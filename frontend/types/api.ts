export type SourceType = 'UPLOAD' | 'YOUTUBE';
export type NoteMode = 'CLASS_ONLY' | 'MODERATE' | 'DEEP';
export type JobStatus = 'QUEUED' | 'DOWNLOADING' | 'EXTRACTING' | 'TRANSCRIBING' | 'VISION' | 'FUSING' | 'SEGMENTING' | 'GENERATING' | 'ENRICHING' | 'DONE' | 'FAILED';
export type ArtifactKind = 'AUDIO' | 'FRAMES' | 'TRANSCRIPT' | 'VISION_OCR' | 'FUSED' | 'SEGMENTS';
export type ExportFormat = 'pdf' | 'md';

export type Job = { 
  id: string; 
  sourceType: SourceType; 
  sourceRef: string; 
  mode: NoteMode; 
  status: JobStatus; 
  progressPct: number; 
  errorMessage: string | null; 
  createdAt: string; 
  updatedAt: string; 
  name?: string;
  description?: string;
  subject?: string;
};

export type Citation = { 
  claim: string; 
  sourceUrl: string; 
  title: string; 
};

export type Notes = { 
  jobId: string; 
  contentMarkdown: string; 
  citations: Citation[]; 
  createdAt: string; 
};

export type Artifact = { 
  id: string; 
  jobId: string; 
  kind: ArtifactKind; 
  s3Key: string; 
  createdAt: string; 
};

export type User = { 
  id: string; 
  email: string; 
  createdAt: string; 
};

export type ApiError = { 
  error: string; 
  message: string; 
  fields?: Record<string, string>; 
};
