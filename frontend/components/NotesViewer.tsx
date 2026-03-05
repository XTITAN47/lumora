import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import { Notes } from '@/types/api';

import { CitationsList } from './CitationsList';

export function NotesViewer({ notes }: { notes: Notes }) {
  if (!notes) return null;

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="prose prose-zinc max-w-none prose-headings:font-bold prose-h1:text-3xl prose-h2:text-2xl prose-p:text-zinc-600 prose-p:leading-relaxed prose-li:text-zinc-600">
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[rehypeKatex]}
        >
          {notes.contentMarkdown || '*No content available.*'}
        </ReactMarkdown>
      </div>
      
      {notes.citations && notes.citations.length > 0 && (
        <div className="mt-12 pt-8 border-t border-zinc-200">
          <CitationsList citations={notes.citations} />
        </div>
      )}
    </div>
  );
}
