"use client";

import { useQuery } from '@tanstack/react-query';
import { getJobs, getJob, getNotes } from '../api/jobs';

export function useJobsList(page: number, size: number) {
  return useQuery({
    queryKey: ['jobs', page, size],
    queryFn: () => getJobs(page, size),
  });
}

export function useJob(id: string) {
  return useQuery({
    queryKey: ['job', id],
    queryFn: () => getJob(id),
    refetchInterval: (query: any) => {
      const status = query.state.data?.status;
      return (status === 'DONE' || status === 'FAILED') ? false : 3000;
    },
  });
}

export function useNotes(id: string, enabled: boolean) {
  return useQuery({
    queryKey: ['notes', id],
    queryFn: () => getNotes(id),
    enabled,
  });
}
