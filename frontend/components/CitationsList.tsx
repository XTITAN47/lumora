import React from 'react';
import { Citation } from '@/types/api';

export function CitationsList({ citations }: { citations: Citation[] }) {
  if (!citations || citations.length === 0) return null;

  return (
    <div className="mt-10 border-t border-gray-200 pt-6 dark:border-gray-700">
      <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">Citations</h3>
      <ul className="space-y-4">
        {citations.map((citation, idx) => (
          <li key={idx} className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 border border-gray-100 dark:border-gray-700 shadow-sm">
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
              {citation.claim}
            </p>
            <div className="mt-3 flex items-center space-x-2 text-xs font-medium text-blue-600 dark:text-blue-400">
              <a href={citation.sourceUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                {citation.title}
              </a>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
