import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

// Third-party reference data — deliberately not routed through apiClient, since that instance
// is configured for our own backend (baseURL + Bearer token interceptor) and this is a public API.
const NG_LOCATIONS_BASE_URL = 'https://nga-states-lga.onrender.com';

export function useNgStatesQuery() {
  return useQuery({
    queryKey: ['ng-locations', 'states'],
    queryFn: async () => (await axios.get<string[]>(`${NG_LOCATIONS_BASE_URL}/fetch`)).data,
    staleTime: Infinity,
  });
}

export function useNgLgasQuery(state: string) {
  return useQuery({
    queryKey: ['ng-locations', 'lgas', state],
    queryFn: async () => (await axios.get<string[]>(NG_LOCATIONS_BASE_URL, { params: { state } })).data,
    enabled: !!state,
    staleTime: Infinity,
  });
}
