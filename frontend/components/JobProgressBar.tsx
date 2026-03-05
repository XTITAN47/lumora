"use client";

import React, { useRef } from 'react';
import { JobStatus } from '@/types/api';

interface JobProgressBarProps {
  status: JobStatus;
  progressPct: number;
}

export function JobProgressBar({ status, progressPct }: JobProgressBarProps) {
  // Spec: progress bar must never move backward — clamp to max seen value
  const maxSeenRef = useRef(0);
  const clamped = Math.max(progressPct, maxSeenRef.current);
  maxSeenRef.current = clamped;

  const isError = status === 'FAILED';
  const isDone = status === 'DONE';

  let barColor = 'bg-zinc-900';
  if (isError) barColor = 'bg-red-500';
  else if (isDone) barColor = 'bg-zinc-900';

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-3">
        <span className="text-sm font-semibold text-zinc-600 uppercase tracking-widest">
          {status || 'Progress'}
        </span>
        <span className="text-sm font-bold text-zinc-900">
          {Math.round(clamped)}%
        </span>
      </div>
      <div className="w-full bg-zinc-100 rounded-full h-2 overflow-hidden border border-zinc-200/50">
        <div 
          className={`h-full rounded-full transition-all duration-500 ease-out ${barColor}`}
          style={{ width: `${Math.min(Math.max(clamped, 0), 100)}%` }}
        />
      </div>
    </div>
  );
}
