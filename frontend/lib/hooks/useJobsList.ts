"use client";

import { useQuery } from '@tanstack/react-query';
import { getJobs } from '../api/jobs';

export function useJobsList(page: number, size: number) {
  return useQuery({
    queryKey: ['jobs', page, size],
    queryFn: () => getJobs(page, size),
  });
}
