import { ApiError } from '@/types/api';
import { getSession } from 'next-auth/react';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/api';

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  let token = null;
  if (typeof window !== 'undefined') {
    const session = await getSession();
    console.log("apiFetch session:", session);
    token = (session as any)?.accessToken || localStorage.getItem('token');
    console.log("apiFetch token resolved:", token ? "Present" : "Missing");
  }
  const headers = new Headers(options.headers || {});
  
  if (token) headers.set('Authorization', `Bearer ${token}`);
  
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  
  const res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  
  if (!res.ok) {
    if (res.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      const { signOut } = await import('next-auth/react');
      await signOut({ callbackUrl: '/login' });
      throw { error: 'UNAUTHORIZED', message: 'Session expired. Redirecting to login.' } as ApiError;
    }
    const err = await res.json().catch(() => ({ error: 'UNKNOWN', message: 'An unknown error occurred' }));
    throw err as ApiError;
  }
  
  return res.json() as Promise<T>;
}
