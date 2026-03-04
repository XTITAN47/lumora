import { apiFetch } from './client';

export type PresignResponse = {
  uploadUrl: string;
  s3Key: string;
};

export async function presign(filename: string, contentType: string): Promise<PresignResponse> {
  return apiFetch<PresignResponse>('/uploads/presign', {
    method: 'POST',
    body: JSON.stringify({ filename, contentType })
  });
}

export function uploadToS3(uploadUrl: string, file: File, onProgress?: (pct: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    
    if (onProgress) {
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const pct = Math.round((e.loaded * 100) / e.total);
          onProgress(pct);
        }
      });
    }
    
    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        reject(new Error(`Upload failed with status ${xhr.status}`));
      }
    });
    
    xhr.addEventListener('error', () => reject(new Error('Network error during upload')));
    xhr.addEventListener('abort', () => reject(new Error('Upload aborted')));
    
    xhr.open('PUT', uploadUrl);
    // Don't pass auth header to S3
    xhr.setRequestHeader('Content-Type', file.type);
    xhr.send(file);
  });
}
