import axios, { type AxiosRequestConfig } from 'axios';
import { useAuthStore, type WorkerUser } from '@/stores/auth.store';

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// /auth/* endpoints only ever hand back an accessToken (confirmed via /auth/google/callback
// and /auth/login) — the user record always has to be fetched separately.
export async function fetchCurrentUser(accessToken: string): Promise<WorkerUser> {
  const res = await apiClient.get<{ data: WorkerUser }>('/users/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return res.data.data;
}

// Mints a fresh accessToken from the httpOnly refresh_token cookie. Used both for mount-time
// rehydration (stores/auth.store.ts only persists user/role, never accessToken) and by the
// response interceptor below when a request comes back 401 mid-session.
export async function refreshSession(): Promise<string> {
  const res = await apiClient.post<{ data: { accessToken: string } }>('/auth/refresh', {}, { withCredentials: true });
  const { accessToken } = res.data.data;
  const user = await fetchCurrentUser(accessToken);
  useAuthStore.getState().setCredentials(user, accessToken);
  return accessToken;
}

// Revokes the httpOnly refresh_token cookie server-side (rotation/blacklist) and clears it via
// Set-Cookie. Local auth state is cleared regardless of whether this call succeeds, so a signed-out
// UI never depends on the backend being reachable — but callers should surface failures, since a
// failed revoke leaves the refresh token usable server-side until it naturally expires.
export async function logout(): Promise<void> {
  try {
    await apiClient.post('/auth/logout', {}, { withCredentials: true });
  } finally {
    useAuthStore.getState().clearAuth();
  }
}

let refreshPromise: Promise<string> | null = null;

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as (AxiosRequestConfig & { _retry?: boolean }) | undefined;

    // Only retry requests that were actually sent as authenticated (had a Bearer header) —
    // this naturally excludes /auth/login and the refresh call itself from looping.
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry && originalRequest.headers?.Authorization) {
      originalRequest._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = refreshSession().finally(() => {
            refreshPromise = null;
          });
        }
        const accessToken = await refreshPromise;
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        useAuthStore.getState().clearAuth();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);
