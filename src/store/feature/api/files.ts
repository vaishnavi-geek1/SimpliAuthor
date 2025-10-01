import { API_BASE_URL } from '@/lib/api-client';
import { getAuthTokenCookie } from '@/lib/auth';

export type UploadedFile = {
  fileId: string;
  fileUrl?: string;
  originalFilename?: string;
  contentType?: string;
  fileSize?: number;
  context?: string;
  entityId?: string;
  entityType?: string;
  [key: string]: unknown;
};

export async function uploadFile(file: File): Promise<UploadedFile> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  const form = new FormData();
  form.append('file', file);

  const res = await fetch(`${API_BASE_URL}/api/files/upload`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: form,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Upload failed (${res.status})`);
  }

  const data = await res.json();
  const payload = (data && data.data) ? data.data : data;
  return payload as UploadedFile;
}

export async function getFileObjectUrl(fileId: string): Promise<string> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');
  const res = await fetch(`${API_BASE_URL}/api/files/${encodeURIComponent(fileId)}`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Download failed (${res.status})`);
  }
  const blob = await res.blob();
  return URL.createObjectURL(blob);
} 