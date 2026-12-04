import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@clerk/react';

export interface Mentee {
  id: string;
  name: string;
  codechef_username: string | null;
  codeforces_username: string | null;
}

export interface PlatformStats {
  username: string;
  profileUrl: string;
  rating: number | null;
  maxRating: number | null;
  title: string | null;
  globalRank: number | null;
  countryRank: number | null;
  contests: { name: string; date: string; rating: number; rank: number | null }[];
}

/** Calls the API as the signed-in mentor. */
export function useApi() {
  const { getToken } = useAuth();
  return useCallback(
    async <T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> => {
      const token = await getToken();
      const res = await fetch(`/api${path}`, {
        method: init.method,
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: init.body === undefined ? undefined : JSON.stringify(init.body),
      }).catch(() => {
        throw new Error('Could not reach the server.');
      });
      if (res.status === 204) return undefined as T;
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error ?? 'The server is unavailable. Check that the API is running.');
      return data as T;
    },
    [getToken]
  );
}

/** Loads a path, ignoring responses that arrive after it changes. */
export function useFetch<T>(path: string) {
  const api = useApi();
  const [state, setState] = useState<{ path: string; data?: T; error?: string }>({ path });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let current = true;
    api<T>(path).then(
      (data) => current && setState({ path, data }),
      (err: Error) => current && setState({ path, error: err.message })
    );
    return () => {
      current = false;
    };
  }, [api, path, version]);

  const fresh: { data?: T; error?: string } = state.path === path ? state : {};
  return {
    data: fresh.data,
    error: fresh.error,
    loading: fresh.data === undefined && fresh.error === undefined,
    reload: useCallback(() => setVersion((v) => v + 1), []),
  };
}
