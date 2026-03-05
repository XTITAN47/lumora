import { CheckCircle2, XCircle, Clock, Loader2 } from 'lucide-react';
import { JobStatus } from '@/types/api';

interface JobStatusBadgeProps {
  status: JobStatus;
}

const IN_PROGRESS_STATUSES: JobStatus[] = [
  'DOWNLOADING', 'EXTRACTING', 'TRANSCRIBING', 'VISION',
  'FUSING', 'SEGMENTING', 'GENERATING', 'ENRICHING'
];

export function JobStatusBadge({ status }: JobStatusBadgeProps) {
  let Icon = Clock;
  let colorClass = 'bg-zinc-100 text-zinc-600 border-zinc-200';
  let text = status || 'UNKNOWN';

  switch (status) {
    case 'DONE':
      Icon = CheckCircle2;
      colorClass = 'bg-zinc-100 text-zinc-900 border-zinc-200';
      break;
    case 'FAILED':
      Icon = XCircle;
      colorClass = 'bg-red-50 text-red-800 border-red-200';
      break;
    case 'QUEUED':
      Icon = Clock;
      colorClass = 'bg-zinc-50 text-zinc-500 border-zinc-200';
      break;
    default:
      if (IN_PROGRESS_STATUSES.includes(status)) {
        Icon = Loader2;
        colorClass = 'bg-zinc-900 text-white border-zinc-900 shadow-sm';
      }
      break;
  }

  const isSpinning = IN_PROGRESS_STATUSES.includes(status);

  return (
    <span className={`inline-flex items-center px-3 py-1.5 rounded-md text-[11px] uppercase tracking-wider font-bold border ${colorClass}`}>
      <Icon className={`w-3.5 h-3.5 mr-1.5 ${isSpinning ? 'animate-spin' : ''}`} />
      {text}
    </span>
  );
}
