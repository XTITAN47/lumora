"use client";

import React, { useState } from 'react';
import { NoteMode, SourceType } from '@/types/api';
import { presign, uploadToS3 } from '../lib/api/uploads';
import { createJob } from '../lib/api/jobs';
import { useRouter } from 'next/navigation';

interface UploadFormProps {
  onJobCreated?: (jobId: string) => void;
}

export function UploadForm({ onJobCreated }: UploadFormProps) {
  const router = useRouter();
  const [sourceType, setSourceType] = useState<SourceType>('UPLOAD');
  const [file, setFile] = useState<File | null>(null);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [noteMode, setNoteMode] = useState<NoteMode>('CLASS_ONLY');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (sourceType === 'UPLOAD') {
        if (!file) throw new Error("Please select a file");
        
        // 1. Presign
        const { uploadUrl, s3Key } = await presign(file.name, file.type);
        
        // 2. Upload directly to S3
        await uploadToS3(uploadUrl, file, setProgress);
        
        // 3. Create Job
        const job = await createJob({
          sourceType: 'UPLOAD',
          sourceRef: s3Key,
          mode: noteMode
        });
        
        if (onJobCreated) onJobCreated(job.id);
        else router.push(`/jobs/${job.id}`);
      } else {
        if (!youtubeUrl) throw new Error("Please enter a YouTube URL");
        
        const job = await createJob({
          sourceType: 'YOUTUBE',
          sourceRef: youtubeUrl,
          mode: noteMode
        });
        
        if (onJobCreated) onJobCreated(job.id);
        else router.push(`/jobs/${job.id}`);
      }
    } catch (err: any) {
      setError(err.message || 'Error creating job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 shadow rounded-lg">
      <h1 className="text-2xl font-bold mb-6 text-gray-900">Create New Job</h1>
      
      {error && <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-md">{error}</div>}
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">Source Type</label>
          <select 
            value={sourceType}
            onChange={(e) => setSourceType(e.target.value as SourceType)}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
          >
            <option value="UPLOAD">File Upload (Audio/Video)</option>
            <option value="YOUTUBE">YouTube Link</option>
          </select>
        </div>

        {sourceType === 'UPLOAD' ? (
          <div>
            <label className="block text-sm font-medium text-gray-700">File</label>
            <input 
              type="file"
              accept="audio/*,video/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
            />
          </div>
        ) : (
          <div>
            <label className="block text-sm font-medium text-gray-700">YouTube URL</label>
            <input 
              type="url"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              placeholder="https://youtube.com/watch?v=..."
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700">Note Mode</label>
          <select 
            value={noteMode}
            onChange={(e) => setNoteMode(e.target.value as NoteMode)}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
          >
            <option value="CLASS_ONLY">Class Only</option>
            <option value="MODERATE">Moderate</option>
            <option value="DEEP">Deep</option>
          </select>
        </div>

        {loading && sourceType === 'UPLOAD' && progress > 0 && (
          <div className="w-full bg-gray-200 rounded-full h-2.5 mt-4">
            <div className="bg-indigo-600 h-2.5 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
          </div>
        )}

        <div className="pt-4">
          <button 
            type="submit" 
            disabled={loading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : 'Create Job'}
          </button>
        </div>
      </form>
    </div>
  );
}
