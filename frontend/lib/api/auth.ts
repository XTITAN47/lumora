import { apiFetch } from './client';
import { User } from '@/types/api';

export type AuthResponse = { token: string; user: User };

export type LoginRequest = { email: string; password: string };
export type RegisterRequest = { email: string; password: string };

export async function login(req: LoginRequest): Promise<AuthResponse> {
  return apiFetch<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(req)
  });
}

export async function register(req: RegisterRequest): Promise<AuthResponse> {
  return apiFetch<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(req)
  });
}
