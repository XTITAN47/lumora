"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createJob } from '../../../../lib/api/jobs';
import { presign, uploadToS3 } from '../../../../lib/api/uploads';
import { useJobsList } from '../../../../lib/hooks/useJobs';
import { NoteMode } from '@/types/api';


export default function NewJobPage() {
  const router = useRouter();
  const { data: pageData } = useJobsList(0, 100);
  const existingSubjects = Array.from(new Set(pageData?.items?.map(j => j.subject).filter(Boolean) as string[]));

  const [step, setStep] = useState(1);
  const [isCreatingNewSubject, setIsCreatingNewSubject] = useState(false);

  const [sourceType, setSourceType] = useState<'UPLOAD' | 'YOUTUBE'>('UPLOAD');
  const [file, setFile] = useState<File | null>(null);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [noteMode, setNoteMode] = useState<NoteMode>('CLASS_ONLY');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [subject, setSubject] = useState('');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) {
      setError("Please select or enter a subject");
      return;
    }
    setError('');
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (sourceType === 'UPLOAD') {
        if (!file) throw new Error("Please select a file");
        const { uploadUrl, s3Key } = await presign(file.name, file.type);
        await uploadToS3(uploadUrl, file, setProgress);
        const job = await createJob({
          sourceType: 'UPLOAD',
          sourceRef: s3Key,
          mode: noteMode,
          name: name || undefined,
          description: description || undefined,
          subject: subject || undefined
        });
        router.push(`/jobs/${job.id}`);
      } else {
        if (!youtubeUrl) throw new Error("Please enter a YouTube URL");
        const job = await createJob({
          sourceType: 'YOUTUBE',
          sourceRef: youtubeUrl,
          mode: noteMode,
          name: name || undefined,
          description: description || undefined,
          subject: subject || undefined
        });
        router.push(`/jobs/${job.id}`);
      }
    } catch (err: any) {
      setError(err.message || 'Error creating job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 md:p-12 border border-zinc-200 shadow-sm rounded-3xl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Create New Job</h1>
        <div className="text-sm font-medium text-zinc-400 bg-zinc-50 px-3 py-1 rounded-full border border-zinc-100">Step {step} of 2</div>
      </div>
      
      {error && <div className="mb-8 p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100">{error}</div>}
      
      {step === 1 ? (
        <form onSubmit={handleNextStep} className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-zinc-900">Select a Subject</h2>
            <p className="text-sm text-zinc-500 mb-4">Group your notes into subjects to keep your workspace organized.</p>
            
            {existingSubjects.length > 0 && !isCreatingNewSubject && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
                {existingSubjects.map(sub => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setSubject(sub)}
                    className={`px-4 py-3 rounded-xl border text-sm font-medium text-left transition-all ${
                      subject === sub 
                        ? 'bg-zinc-900 border-zinc-900 text-white shadow-md shadow-zinc-900/20' 
                        : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400 hover:bg-zinc-50'
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            )}

            {!isCreatingNewSubject && existingSubjects.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setIsCreatingNewSubject(true);
                  setSubject('');
                }}
                className="text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors flex items-center gap-2"
              >
                + Create new subject
              </button>
            ) : (
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-zinc-900">New Subject Name</label>
                <input 
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:bg-white transition-all text-sm"
                  placeholder="e.g. Physics 101"
                  autoFocus
                />
                {existingSubjects.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreatingNewSubject(false);
                      setSubject('');
                    }}
                    className="text-sm font-medium text-zinc-500 hover:text-zinc-900 mt-2 inline-block"
                  >
                    Cancel
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="pt-6">
            <button 
              type="submit" 
              className="w-full flex justify-center py-4 px-4 rounded-xl text-sm font-bold text-white bg-zinc-900 hover:bg-zinc-800 hover:scale-[1.01] transition-all"
            >
              Next Step
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-zinc-900">Job Name (Optional)</label>
              <input 
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:bg-white transition-all text-sm"
                placeholder="e.g. Lecture 4: Thermodynamics"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-zinc-900">Description (Optional)</label>
              <textarea 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:bg-white transition-all text-sm h-24 resize-none"
                placeholder="Any context you want to save for this job..."
              />
            </div>
          </div>

          <div className="border-t border-zinc-100 my-6"></div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-zinc-900">Source Type</label>
            <select 
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value as 'UPLOAD' | 'YOUTUBE')}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:bg-white transition-all text-sm appearance-none"
            >
              <option value="UPLOAD">File Upload (Audio/Video)</option>
              <option value="YOUTUBE">YouTube Link</option>
            </select>
          </div>

          {sourceType === 'UPLOAD' ? (
            <div key="upload" className="space-y-2">
              <label className="block text-sm font-semibold text-zinc-900">File</label>
              <input 
                type="file"
                accept="audio/*,video/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="w-full text-sm text-zinc-500 file:mr-4 file:py-3 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-zinc-100 file:text-zinc-900 hover:file:bg-zinc-200 cursor-pointer"
              />
            </div>
          ) : (
            <div key="youtube" className="space-y-2">
              <label className="block text-sm font-semibold text-zinc-900">YouTube URL</label>
              <input 
                type="url"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:bg-white transition-all text-sm"
                placeholder="https://youtube.com/watch?v=..."
              />
            </div>
          )}

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-zinc-900">Note Mode</label>
            <select 
              value={noteMode}
              onChange={(e) => setNoteMode(e.target.value as NoteMode)}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:bg-white transition-all text-sm appearance-none"
            >
              <option value="CLASS_ONLY">Class Only (Fastest)</option>
              <option value="MODERATE">Moderate (Web Verification)</option>
              <option value="DEEP">Deep (Extensive Web Verification)</option>
            </select>
          </div>

          {loading && sourceType === 'UPLOAD' && progress > 0 && (
            <div className="w-full bg-zinc-100 rounded-full h-2 mt-4 overflow-hidden">
              <div className="bg-zinc-900 h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
            </div>
          )}

          <div className="pt-6 flex gap-3">
            <button 
              type="button"
              onClick={() => setStep(1)}
              disabled={loading}
              className="px-6 py-4 rounded-xl text-sm font-bold text-zinc-700 bg-zinc-100 hover:bg-zinc-200 transition-all disabled:opacity-50"
            >
              Back
            </button>
            <button 
              type="submit" 
              disabled={loading}
              className="flex-1 flex justify-center py-4 px-4 rounded-xl text-sm font-bold text-white bg-zinc-900 hover:bg-zinc-800 hover:scale-[1.01] transition-all disabled:bg-zinc-300 disabled:text-zinc-500 disabled:scale-100 disabled:cursor-not-allowed"
            >
              {loading ? 'Processing...' : 'Create Job'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
