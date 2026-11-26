import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface WorkerUser {
  id: string;
  email: string | null;
  phone: string | null;
  role: 'HW' | 'HS' | 'hw' | 'hs';
}

interface AuthState {
  user: WorkerUser | null;
  role: 'HW' | 'HS' | 'hw' | 'hs' | null;
  accessToken: string | null;
  isWorker: boolean;
  isStudent: boolean;
  setCredentials: (user: WorkerUser, accessToken: string) => void;
  clearAuth: () => void;
}

// middleware.ts (proxy.ts) runs server-side and can't see this store's in-memory accessToken,
// so a plain marker cookie is what it checks to gate /dashboard etc. It carries no sensitive
// data — real authorization is always the Bearer accessToken kept in memory here.
const SESSION_COOKIE = 'cg-session';

function setSessionCookie() {
  document.cookie = `${SESSION_COOKIE}=1; path=/; max-age=2592000; samesite=lax`;
}

function clearSessionCookie() {
  document.cookie = `${SESSION_COOKIE}=; path=/; max-age=0; samesite=lax`;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      role: null,
      accessToken: null,
      isWorker: false,
      isStudent: false,
      setCredentials: (user, accessToken) => {
        setSessionCookie();
        const normalizedRole = (user.role || '').toUpperCase() as 'HW' | 'HS';
        set({
          user: { ...user, role: normalizedRole },
          accessToken,
          role: normalizedRole,
          isWorker: normalizedRole === 'HW',
          isStudent: normalizedRole === 'HS',
        });
      },
      clearAuth: () => {
        clearSessionCookie();
        set({ user: null, role: null, accessToken: null, isWorker: false, isStudent: false });
      },
    }),
    {
      name: 'cg-worker-auth',
      partialize: (s) => ({ user: s.user, role: s.role }),
    },
  ),
);
