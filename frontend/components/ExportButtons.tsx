"use client";

import React, { useState } from 'react';
import { FileText, FileDown } from 'lucide-react';
import { downloadExport } from '../lib/api/jobs';
import { useAuth } from '../lib/auth/useAuth';

export function ExportButtons({ jobId }: { jobId: string }) {
  const { token } = useAuth();
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [isExportingMD, setIsExportingMD] = useState(false);

  const handleExport = async (format: 'pdf' | 'md') => {
    if (!token || !jobId) return;
    
    try {
      if (format === 'pdf') setIsExportingPDF(true);
      else setIsExportingMD(true);

      await downloadExport(jobId, format, token);
    } catch (err) {
      console.error(`Export to ${format} failed:`, err);
      alert(`Failed to export ${format.toUpperCase()}`);
    } finally {
      if (format === 'pdf') setIsExportingPDF(false);
      else setIsExportingMD(false);
    }
  };

  return (
    <div className="flex items-center space-x-3">
      <button
        onClick={() => handleExport('pdf')}
        disabled={isExportingPDF || !token}
        className="inline-flex items-center justify-center px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
      >
        <FileDown className="w-4 h-4 mr-2" />
        {isExportingPDF ? 'Exporting...' : 'Export PDF'}
      </button>

      <button
        onClick={() => handleExport('md')}
        disabled={isExportingMD || !token}
        className="inline-flex items-center justify-center px-4 py-2 bg-gray-800 hover:bg-gray-900 dark:bg-gray-700 dark:hover:bg-gray-600 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
      >
        <FileText className="w-4 h-4 mr-2" />
        {isExportingMD ? 'Exporting...' : 'Export MD'}
      </button>
    </div>
  );
}
