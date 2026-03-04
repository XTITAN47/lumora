import { apiFetch, API_BASE_URL } from './client';
import { Job, Notes, ExportFormat, SourceType, NoteMode } from '@/types/api';

export type Paginated<T> = {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
};

export async function createJob(req: { sourceType: SourceType; sourceRef: string; mode: NoteMode; name?: string; description?: string; subject?: string }): Promise<Job> {
  return apiFetch<Job>('/jobs', {
    method: 'POST',
    body: JSON.stringify(req)
  });
}

export async function getJobs(page: number = 0, size: number = 10): Promise<Paginated<Job>> {
  return apiFetch<Paginated<Job>>(`/jobs?page=${page}&size=${size}`);
}

export async function getJob(id: string): Promise<Job> {
  return apiFetch<Job>(`/jobs/${id}`);
}

export async function getNotes(id: string): Promise<Notes> {
  return apiFetch<Notes>(`/jobs/${id}/notes`);
}

export async function downloadExport(id: string, fmt: ExportFormat, token: string | null): Promise<void> {
  const headers = new Headers();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  
  const res = await fetch(`${API_BASE_URL}/jobs/${id}/export?fmt=${fmt}`, { headers });
  
  if (!res.ok) {
    throw new Error('Failed to download export');
  }
  
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `notes-${id}.${fmt}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
