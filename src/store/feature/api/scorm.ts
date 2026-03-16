import { API_BASE_URL } from '@/lib/api-client';
import { getAuthTokenCookie } from '@/lib/auth';

export type ScormVersion = 'SCORM_1.2' | 'SCORM_2004';

export interface ScormPollingResponse {
  success: boolean;
  status: number;
  message: string;
  data: {
    jobId: string;
    status: string;
    progressPercent?: number;
    resultFileName?: string | null;
    originalFileName?: string;
    errorMessage?: string | null;
    createdAt?: string;
    completedAt?: string | null;
  };
  timestamp: string;
}

export interface ScormPollingStatusResponse {
  success: boolean;
  status: number;
  message: string;
  data: {
    jobId: string;
    status: 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
    progressPercent: number;
    originalFileName: string;
    resultFileName: string | null;
    errorMessage: string | null;
    createdAt: string;
    completedAt: string | null;
  };
  timestamp: string;
}

export async function uploadScormPolling(file: File, version: ScormVersion, edition?: string): Promise<ScormPollingResponse> {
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

  const res = await fetch(`${API_BASE_URL}/api/scorm/polling/convert`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: form,
  });

  if (!res.ok) {
    let errorMsg = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data.error) errorMsg = data.error;
    } catch {
      const text = await res.text();
      if (text) errorMsg = text;
    }
    throw new Error(errorMsg);
  }

  return await res.json();
}

export async function getScormPollingStatus(jobId: string): Promise<ScormPollingStatusResponse> {
  const token = getAuthTokenCookie();
  if (!token) {
    throw new Error('Not authenticated');
  }

  const res = await fetch(`${API_BASE_URL}/api/scorm/polling/status/${jobId}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error(`Request failed (${res.status})`);
  }

  return await res.json();
}

export async function downloadScormPolling(jobId: string): Promise<Blob> {
  const token = getAuthTokenCookie();
  if (!token) {
    throw new Error('Not authenticated');
  }

  const res = await fetch(`${API_BASE_URL}/api/scorm/polling/download/${jobId}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error(`Download failed (${res.status})`);
  }

  return await res.blob();
}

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


