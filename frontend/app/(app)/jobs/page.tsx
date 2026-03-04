"use client";

import { useJobsList } from '../../../lib/hooks/useJobs';
import Link from 'next/link';
import { Job } from '@/types/api';

export default function JobsPage() {
  const { data: pageData, isLoading, error } = useJobsList(0, 20);
  const jobs = pageData?.items;

  if (isLoading) return <div className="text-center py-10">Loading jobs...</div>;
  if (error) return <div className="text-red-500 text-center py-10">Error loading jobs</div>;

  const groupedJobs = jobs?.reduce((acc, job) => {
    const subject = job.subject || 'Uncategorized';
    if (!acc[subject]) acc[subject] = [];
    acc[subject].push(job);
    return acc;
  }, {} as Record<string, Job[]>) || {};

  const subjects = Object.keys(groupedJobs).sort((a, b) => {
    if (a === 'Uncategorized') return 1;
    if (b === 'Uncategorized') return -1;
    return a.localeCompare(b);
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 mb-2">Your Workspace</h1>
          <p className="text-zinc-500">Manage your generated lecture notes by subject</p>
        </div>
        <Link 
          href="/jobs/new"
          className="inline-flex items-center justify-center px-6 py-2.5 rounded-full text-sm font-semibold text-white bg-zinc-900 hover:bg-zinc-800 hover:scale-[1.02] transition-all shadow-sm"
        >
          + New Job
        </Link>
      </div>

      {(!jobs || jobs.length === 0) ? (
        <div className="w-full py-20 text-center border-2 border-dashed border-zinc-200 rounded-3xl bg-zinc-50/50">
          <p className="text-zinc-500 mb-4">No jobs found.</p>
          <Link href="/jobs/new" className="text-sm font-semibold text-zinc-900 hover:underline">Click here to create your first job</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjects.map(subject => {
            const count = groupedJobs[subject].length;
            const encodedSubject = encodeURIComponent(subject);
            return (
              <Link 
                href={`/jobs/subject/${encodedSubject}`} 
                key={subject} 
                className="group block bg-white border border-zinc-200 rounded-3xl p-8 hover:border-zinc-400 hover:shadow-xl hover:shadow-zinc-900/5 transition-all duration-300 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-zinc-50 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-zinc-100 transition-colors"></div>
                
                <h3 className="text-2xl font-bold tracking-tight text-zinc-900 mb-3 relative z-10">{subject}</h3>
                <div className="flex items-center gap-2 text-sm font-medium text-zinc-500 relative z-10">
                  <span className="w-2 h-2 rounded-full bg-zinc-300 group-hover:bg-zinc-900 transition-colors"></span>
                  {count} {count === 1 ? 'Note' : 'Notes'}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
