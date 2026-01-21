import { API_BASE_URL } from '@/lib/api-client';
import { getAuthTokenCookie } from '@/lib/auth';

export type ScormVersion = 'SCORM_1.2' | 'SCORM_2004';

export async function convertToScorm(file: File, version: ScormVersion, edition?: string): Promise<Blob> {
  const token = getAuthTokenCookie();
  if (!token) {
    throw new Error('Not authenticated');
  }

  const form = new FormData();
  form.append('file', file);
  form.append('version', version);
  if (edition) {
    form.append('edition', edition);
  }

  const res = await fetch(`${API_BASE_URL}/api/scorm/convert`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: form,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed (${res.status})`);
  }

  return await res.blob();
}


export interface ExportOptions {
  exportType: ScormVersion;
  scorm2004Edition?: string;
  reporting?: string;
  trackingType?: string;
  completionThreshold?: number;
  passingScore?: number;
  packageName?: string;
}

export async function exportCourse(courseId: string, options: ExportOptions): Promise<Blob> {
  const token = getAuthTokenCookie();
  if (!token) {
    throw new Error('Not authenticated');
  }
  const res = await fetch(`${API_BASE_URL}/api/export/course`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ courseId, ...options }),
    credentials: 'include',
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed (${res.status})`);
  }
  return await res.blob();
}


