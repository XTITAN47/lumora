"use client";

import { use } from 'react';
import { useJob, useNotes } from '../../../../lib/hooks/useJobs';
import { JobProgressBar } from '../../../../components/JobProgressBar';
import { JobStatusBadge } from '../../../../components/JobStatusBadge';
import { NotesViewer } from '../../../../components/NotesViewer';
import { ExportButtons } from '../../../../components/ExportButtons';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

export default function JobDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: job, isLoading, error } = useJob(id);
  const { data: notes } = useNotes(id, job?.status === 'DONE');

  if (isLoading) return <div className="text-center py-10 text-zinc-500">Loading job details...</div>;
  if (error || !job) return <div className="text-red-500 text-center py-10">Error loading job details</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Link href="/jobs" className="inline-flex items-center text-sm font-medium text-zinc-500 hover:text-zinc-900 transition-colors group">
        <ChevronLeft className="w-4 h-4 mr-1 transition-transform group-hover:-translate-x-1" /> Back to Workspace
      </Link>
      
      <div className="bg-white border border-zinc-200 px-6 py-8 md:px-10 md:py-10 rounded-3xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              {job.subject && (
                <span className="px-3 py-1 bg-zinc-100 text-zinc-600 text-xs font-bold uppercase tracking-widest rounded-full border border-zinc-200">
                  {job.subject}
                </span>
              )}
              <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest">Job ID: {job.id}</h2>
            </div>
            <div className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-900 break-words mb-3">
              {job.name || job.sourceRef}
            </div>
            {job.description && (
              <p className="text-zinc-500 text-sm md:text-base leading-relaxed max-w-2xl">
                {job.description}
              </p>
            )}
          </div>
          <div>
            <JobStatusBadge status={job.status} />
          </div>
        </div>

        <JobProgressBar status={job.status} progressPct={job.progressPct} />
        
        {job.status === 'FAILED' && (
          <div className="mt-8 p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 text-sm font-medium">
            Error: {job.errorMessage || 'Unknown error occurred during processing.'}
          </div>
        )}
      </div>

      {job.status === 'DONE' && notes && (
        <div className="bg-white border border-zinc-200 rounded-3xl flex flex-col h-[700px] overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
            <h3 className="text-sm font-semibold text-zinc-900 uppercase tracking-wider">Generated Notes</h3>
            <ExportButtons jobId={job.id} />
          </div>
          <div className="flex-1 overflow-auto p-6 md:p-10 bg-white">
            <NotesViewer notes={notes} />
          </div>
        </div>
      )}
    </div>
  );
}
