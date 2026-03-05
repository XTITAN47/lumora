"use client";

import { use } from 'react';
import { useJobsList } from '../../../../../lib/hooks/useJobs';
import Link from 'next/link';
import { Job } from '@/types/api';
import { JobStatusBadge } from '../../../../../components/JobStatusBadge';
import { ChevronLeft } from 'lucide-react';

export default function SubjectPage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject: encodedSubject } = use(params);
  const subjectName = decodeURIComponent(encodedSubject);
  const { data: pageData, isLoading, error } = useJobsList(0, 100);
  
  const jobs = pageData?.items?.filter(job => {
    const jobSubject = job.subject || 'Uncategorized';
    return jobSubject === subjectName;
  });

  if (isLoading) return <div className="text-center py-10">Loading notes...</div>;
  if (error) return <div className="text-red-500 text-center py-10">Error loading notes</div>;

  return (
    <div>
      <div className="mb-8">
        <Link href="/jobs" className="inline-flex items-center text-sm font-medium text-zinc-500 hover:text-zinc-900 transition-colors group mb-6">
          <ChevronLeft className="w-4 h-4 mr-1 transition-transform group-hover:-translate-x-1" /> Back to Workspace
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-zinc-900"></div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-zinc-900">{subjectName}</h1>
        </div>
        <p className="text-zinc-500 mt-2 ml-6">All notes grouped under this subject</p>
      </div>

      {(!jobs || jobs.length === 0) ? (
        <div className="w-full py-20 text-center border-2 border-dashed border-zinc-200 rounded-3xl bg-zinc-50/50">
          <p className="text-zinc-500 mb-4">No notes found for this subject.</p>
          <Link href="/jobs/new" className="text-sm font-semibold text-zinc-900 hover:underline">Click here to create a new job</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map((job: Job) => (
            <Link href={`/jobs/${job.id}`} key={job.id} className="group flex flex-col bg-white border border-zinc-200 rounded-2xl p-6 hover:border-zinc-400 hover:shadow-xl hover:shadow-zinc-900/5 transition-all duration-200 h-full">
              <div className="flex justify-between items-start mb-6">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest bg-zinc-50 px-2 py-1 rounded-md border border-zinc-100">{job.sourceType}</span>
                <JobStatusBadge status={job.status} />
              </div>
              <h3 className="font-semibold text-zinc-900 truncate leading-snug">{job.name || job.sourceRef || job.id}</h3>
              {job.description && <p className="text-sm text-zinc-500 mt-2 line-clamp-2">{job.description}</p>}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
