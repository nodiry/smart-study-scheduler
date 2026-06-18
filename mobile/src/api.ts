import * as SecureStore from 'expo-secure-store';
import type { User } from './types';

const BASE = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3003';

const KEYS = {
  token: 'ss_access_token',
  did:   'ss_device_id',
};

async function headers(): Promise<Record<string, string>> {
  const [token, did] = await Promise.all([
    SecureStore.getItemAsync(KEYS.token),
    SecureStore.getItemAsync(KEYS.did),
  ]);
  const h: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) h['Access']    = token;
  if (did)   h['deviceid']  = did;
  return h;
}

async function req<T = unknown>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: await headers(),
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error((data as any).message ?? 'Request failed');
  return data as T;
}

export const api = {
  auth: {
    signup: async (email: string, password: string) => {
      // Server returns deviceId in body (mobile-compatible endpoint)
      const data = await req<{ message: string; deviceId?: string }>(
        'POST', '/auth/signup', { email, password }
      );
      if (data.deviceId) await SecureStore.setItemAsync(KEYS.did, data.deviceId);
      return data;
    },
    signin: async (email: string, password: string) => {
      // Server returns accessToken in body alongside cookie (mobile-compatible)
      const data = await req<{ user: User; accessToken?: string }>(
        'POST', '/auth/signin', { email, password }
      );
      if (data.accessToken) await SecureStore.setItemAsync(KEYS.token, data.accessToken);
      return data;
    },
    logout: async () => {
      await SecureStore.deleteItemAsync(KEYS.token);
      return req('POST', '/auth/logout');
    },
  },
  user: {
    me:     ()                  => req<{ user: User }>('GET',    '/user/me'),
    update: (data: Partial<User>) => req<{ user: User }>('PUT',    '/user/me', data),
    delete: async () => {
      await SecureStore.deleteItemAsync(KEYS.token);
      return req('DELETE', '/user/me');
    },
  },
  test: {
    questions: (lang: string) =>
      req<{ ocean: any; asrs: any; mctq: any }>('GET', `/test/questions?lang=${lang}`),
    saveOcean: (result: unknown) => req<{ user: User }>('POST', '/test/ocean', { result }),
    saveAsrs:  (result: unknown) => req<{ user: User }>('POST', '/test/asrs',  { result }),
    saveMctq:  (result: unknown) => req<{ user: User }>('POST', '/test/mctq',  { result }),
  },
};

export async function initAuth(): Promise<User | null> {
  try {
    const token = await SecureStore.getItemAsync(KEYS.token);
    if (!token) return null;
    const { user } = await api.user.me();
    return user;
  } catch {
    return null;
  }
}
