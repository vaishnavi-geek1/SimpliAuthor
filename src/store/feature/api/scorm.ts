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

export interface ScormEditorUploadResponse {
  success: boolean;
  status: number;
  data: {
    sessionId: string;
    tool: string;
    status: string;
    courseStructure: {
      sessionId: string;
      title: string;
      slides: {
        slideId: number;
        title: string;
        htmlFileName: string;
      }[];
    };
  };
  count: number;
  errorCode: string;
  timestamp: string;
  error: string;
  message: string;
}

export interface ScormEditorSlideResponse {
  success: boolean;
  status: number;
  data: {
    slideId: number;
    blocks: {
      blockId: number;
      type: string;
      content: string;
      displayType?: string;
    }[];
  };
  count: number;
  errorCode: string;
  timestamp: string;
  error: string;
  message: string;
}

export async function uploadScormEditor(file: File): Promise<ScormEditorUploadResponse> {
  const token = getAuthTokenCookie();
  if (!token) {
    throw new Error('Not authenticated');
  }

  const form = new FormData();
  form.append('file', file);

  const res = await fetch(`${API_BASE_URL}/api/scorm/editor/upload`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: form,
  });

  if (!res.ok) {
    let errorMsg = `Upload failed (${res.status})`;
    try {
      const data = await res.json();
      if (data.error || data.message) errorMsg = data.error || data.message;
    } catch {
      const text = await res.text();
      if (text) errorMsg = text;
    }
    throw new Error(errorMsg);
  }

  return await res.json();
}

export async function getScormEditorSlide(sessionId: string, slideId: number): Promise<ScormEditorSlideResponse> {
  const token = getAuthTokenCookie();
  if (!token) {
    throw new Error('Not authenticated');
  }

  const res = await fetch(`${API_BASE_URL}/api/scorm/editor/sessions/${sessionId}/slides/${slideId}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch slide (${res.status})`);
  }

  return await res.json();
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

export interface ScormEditorMediaResponse {
  success: boolean;
  status: number;
  data: {
    images: string[];
    videos: string[];
    audio: string[];
  };
  count: number;
  errorCode: string;
  timestamp: string;
  error: string;
  details: {
    field: string;
    message: string;
  }[];
  message: string;
}

export async function getScormEditorMedia(sessionId: string): Promise<ScormEditorMediaResponse> {
  const token = getAuthTokenCookie();
  if (!token) {
    throw new Error('Not authenticated');
  }

  const res = await fetch(`${API_BASE_URL}/api/scorm/editor/sessions/${sessionId}/media`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch media (${res.status})`);
  }

  return await res.json();
}

export interface ScormEditorImagesResponse {
  success: boolean;
  status: number;
  data: string[];
  count: number;
  errorCode: string;
  timestamp: string;
  error: string;
  details: { field: string; message: string }[];
  message: string;
}

export interface ScormEditorAudiosResponse {
  success: boolean;
  status: number;
  data: string[];
  count: number;
  errorCode: string;
  timestamp: string;
  error: string;
  details: { field: string; message: string }[];
  message: string;
}

export interface ScormEditorAudiosResponse {
  success: boolean;
  status: number;
  data: string[];
  count: number;
  errorCode: string;
  timestamp: string;
  error: string;
  details: { field: string; message: string }[];
  message: string;
}

export async function getScormEditorImages(sessionId: string): Promise<ScormEditorImagesResponse> {
  const token = getAuthTokenCookie();
  if (!token) {
    throw new Error('Not authenticated');
  }

  const res = await fetch(`${API_BASE_URL}/api/scorm/editor/sessions/${sessionId}/images`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch images (${res.status})`);
  }

  return await res.json();
}

export async function getScormEditorAudios(sessionId: string): Promise<ScormEditorAudiosResponse> {
  const token = getAuthTokenCookie();
  if (!token) {
    throw new Error('Not authenticated');
  }

  const res = await fetch(`${API_BASE_URL}/api/scorm/editor/sessions/${sessionId}/audios`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch audios (${res.status})`);
  }

  return await res.json();
}

export async function uploadScormEditorMedia(
  sessionId: string,
  mediaId: string,
  file: File,
): Promise<{ success: boolean; message?: string }> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  const form = new FormData();
  form.append('file', file);
  form.append('mediaId', mediaId);

  const res = await fetch(`${API_BASE_URL}/api/scorm/editor/sessions/${sessionId}/media/upload`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `Upload failed (${res.status})`);
  }

  return await res.json();
}

export async function saveScormEditorSlideBlocks(
  sessionId: string,
  slideId: number,
  blocks: { blockId: number; type: string; content: string; displayType?: string }[]
): Promise<{ success: boolean; message: string }> {
  const token = getAuthTokenCookie();
  if (!token) {
    throw new Error('Not authenticated');
  }

  const res = await fetch(`${API_BASE_URL}/api/scorm/editor/sessions/${sessionId}/slides/${slideId}/blocks`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ blocks }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `Failed to save blocks (${res.status})`);
  }

  return await res.json();
}

export interface ScormEditorExportResponse {
  success: boolean;
  status: number;
  data: {
    downloadUrl: string;
  };
  count: number;
  errorCode: string;
  timestamp: string;
  error: string;
  details: { field: string; message: string }[];
  message: string;
}

export async function exportScormEditorSession(sessionId: string): Promise<ScormEditorExportResponse> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  const res = await fetch(`${API_BASE_URL}/api/scorm/editor/sessions/${sessionId}/export`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `Export failed (${res.status})`);
  }

  return await res.json();
}

export async function downloadScormEditorSession(sessionId: string): Promise<Blob> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  const res = await fetch(`${API_BASE_URL}/api/scorm/editor/sessions/${sessionId}/download`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `Download failed (${res.status})`);
  }

  return await res.blob();
}
export interface ScormEditorPreviewResponse {
  success: boolean;
  status: number;
  data: {
    previewUrl: string;
  };
  count: number;
  errorCode: string;
  timestamp: string;
  error: string;
  message: string;
}

export async function previewScormEditorSession(sessionId: string): Promise<ScormEditorPreviewResponse> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  const res = await fetch(`${API_BASE_URL}/api/scorm/editor/sessions/${sessionId}/preview`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `Preview failed (${res.status})`);
  }

  return await res.json();
}
