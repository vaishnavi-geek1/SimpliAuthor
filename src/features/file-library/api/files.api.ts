import { API_BASE_URL } from '@/lib/api-client';
import { getAuthTokenCookie } from '@/lib/auth';

export type UploadedFile = {
  id: string;
  fileId?: string; // For backwards compatibility
  fileUrl?: string;
  originalFilename?: string;
  storedFilename?: string;
  contentType?: string;
  fileSize?: number;
  context?: string;
  entityId?: string;
  entityType?: string;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string | null;
  [key: string]: unknown;
};

export type FileResponse = {
  id: string;
  originalFilename: string;
  storedFilename: string;
  fileUrl: string;
  fileSize: number;
  contentType: string;
  context: string;
  entityId: string;
  entityType: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string | null;
  // Optional metadata fields that may be returned by API
  altText?: string;
  description?: string;
  tag?: string; // comma-separated tags
  generatedByAI?: boolean;
  promptText?: string | null;
};

// Based on the actual API response structure
export type FilesListResponse = {
  success: boolean;
  status: number;
  message: string;
  data: {
    size: number;
    totalPages: number;
    files: FileResponse[];
  };
};

export type UpdateFileRequest = {
  filename?: string;
  fileId: string;
  altText?: string;
  description?: string;
  tag?: string; // comma-separated list
};

export type FileDetailsResponse = {
  success: boolean;
  status: number;
  message: string;
  data: {
    id: string;
    originalFilename: string;
    storedFilename: string;
    fileUrl: string;
    fileSize: number;
    contentType: string;
    context: string;
    entityId: string;
    entityType: string;
    createdAt: string;
    updatedAt: string;
    createdByUser?: {
      userId: string;
      firstName: string;
      lastName: string;
      email: string;
    } | null;
    updatedByUser?: {
      userId: string;
      firstName: string;
      lastName: string;
      email: string;
    } | null;
  };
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
  // console.log('Upload response:', data);

  // The API returns a response with a data property
  let payload = (data && data.data) ? data.data : data;

  // Map the API response to match our expected structure
  if (payload.id) {
    payload = {
      ...payload,
      fileId: payload.id, // For backwards compatibility
    };
  }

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

export async function downloadFile(fileId: string, filename?: string): Promise<void> {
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
  const url = URL.createObjectURL(blob);

  // Get filename from Content-Disposition header or use provided filename
  let downloadFilename = filename;
  const contentDisposition = res.headers.get('Content-Disposition');
  if (contentDisposition) {
    const filenameMatch = contentDisposition.match(/filename="?(.+)"?/i);
    if (filenameMatch) {
      downloadFilename = filenameMatch[1];
    }
  }

  // Create a temporary link and trigger download
  const link = document.createElement('a');
  link.href = url;
  link.download = downloadFilename || 'download';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Clean up the object URL
  URL.revokeObjectURL(url);
}

export type FilesQueryFilters = {
  contentTypeDetail?: string;
  name?: string;
  tag?: string;
  uploader?: string; // created_by
  generatedByAI?: boolean;
};

export async function getFiles(
  page: number = 1,
  size: number = 10,
  contentType?: string,
  filters?: FilesQueryFilters,
): Promise<FilesListResponse> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  // Build query parameters
  const params = new URLSearchParams();
  // API expects page starting at 0; convert 1-based inputs to 0-based
  const zeroBasedPage = Math.max(0, page - 1);
  params.set('page', zeroBasedPage.toString());
  params.set('size', size.toString());

  // Add contentType filter if provided
  if (contentType) {
    params.append('contentType', contentType);
  }

  if (filters?.contentTypeDetail) {
    params.append('contentTypeDetail', filters.contentTypeDetail);
  }
  if (filters?.name) {
    params.append('name', filters.name);
  }
  if (filters?.tag) {
    params.append('tag', filters.tag);
  }
  if (filters?.uploader) {
    params.append('uploader', filters.uploader);
  }
  if (filters?.generatedByAI !== undefined) {
    params.append('generatedByAI', String(filters.generatedByAI));
  }

  const url = `${API_BASE_URL}/api/files?${params.toString()}`;
  // console.log('Fetching files from:', url);

  const res = await fetch(url, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Failed to fetch files (${res.status})`);
  }

  const data = await res.json();
  //console.log('Files API response:', data);

  return data as FilesListResponse;
}

export async function getFileDetails(fileId: string): Promise<FileDetailsResponse> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  // Try the main files endpoint first
  const url = `${API_BASE_URL}/api/files/${encodeURIComponent(fileId)}`;
  
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Accept': 'application/json'
      },
    });

    if (res.ok) {
      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const result = await res.json();
        if (result.data) return result as FileDetailsResponse;
        return {
          success: true,
          status: 200,
          message: 'Success',
          data: result
        };
      }
      
      // If it's not JSON, try headers
      const contentDisposition = res.headers.get('Content-Disposition');
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="?(.+)"?/i);
        if (filenameMatch?.[1]) {
          return {
            success: true,
            status: 200,
            message: 'Metadata from headers',
            data: {
              id: fileId,
              originalFilename: filenameMatch[1],
              fileSize: parseInt(res.headers.get('content-length') || '0'),
              contentType: res.headers.get('content-type') || '',
            } as any
          };
        }
      }
    }
  } catch (error) {
    console.error('Failed to fetch from main files endpoint:', error);
  }

  // SECONDARY RECOVERY: Search in the file library list
  // Many backends allow searching for the file ID or including it in the general list
  try {
    // We search the first 50 files for a match. Most recent attachments will be here.
    const listResponse = await getFiles(1, 50);
    if (listResponse.success && listResponse.data?.files) {
      const found = listResponse.data.files.find(f => f.id === fileId);
      if (found) {
        return {
          success: true,
          status: 200,
          message: 'Recovered from library list',
          data: found as any
        };
      }
    }
  } catch (e) {
    console.error('Failed recovery via library list:', e);
  }

  // Fallback to the details endpoint
  const detailsUrl = `${API_BASE_URL}/api/files/details/${encodeURIComponent(fileId)}`;
  try {
    const res = await fetch(detailsUrl, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) return await res.json();
  } catch (e) {
    // Ignore
  }

  throw new Error('Could not retrieve file details from any endpoint');
}

export async function deleteFile(fileId: string): Promise<void> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  const url = `${API_BASE_URL}/api/files/${fileId}`;
  //console.log('Deleting file:', url);

  const res = await fetch(url, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Failed to delete file (${res.status})`);
  }

}

export async function updateFile(payload: UpdateFileRequest): Promise<void> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  const url = `${API_BASE_URL}/api/files`;
  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Failed to update file (${res.status})`);
  }
}

export type ContentTypeResponse = {
  success: boolean;
  status: number;
  message: string;
  data: string[];
};

export async function getContentTypes(pattern?: string): Promise<ContentTypeResponse> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  const params = new URLSearchParams();
  if (pattern) {
    params.append('pattern', pattern);
  }
  const queryString = params.toString();
  const url = `${API_BASE_URL}/api/files/content-types${queryString ? `?${queryString}` : ''}`;

  const res = await fetch(url, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Failed to fetch content types (${res.status})`);
  }

  const data = await res.json();
  return data as ContentTypeResponse;
}

export type GenerateImageRequest = {
  prompt: string;
  n?: number;
  size?: string;
  provider?: string;
  model?: string;
};

export type GenerateImageResponse = {
  success: boolean;
  message: string;
  data: {
    imageUrls: string[];
    sessionId: string;
    [key: string]: any;
  };
};

export async function generateImage(payload: GenerateImageRequest): Promise<{ imageUrls: string[]; sessionId: string }> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  const res = await fetch(`${API_BASE_URL}/api/ai/image`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      prompt: payload.prompt,
      n: payload.n || 1,
      size: payload.size || '1024x1024',
      provider: payload.provider || 'openai',
      model: payload.model || 'dall-e-2',
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Generation failed (${res.status})`);
  }

  const data = await res.json();
  
  // Robustly extract data from potential wrappers
  const responsePayload = (data && data.data) ? data.data : data;
  const success = data.success !== undefined ? data.success : (data.status === 200 || data.status === 201);
  
  // Extract image URLs from various possible fields
  const rawUrls = responsePayload.imageUrls || responsePayload.images || responsePayload.urls || [];
  const sessionId = responsePayload.sessionId || responsePayload.id || "";

  if (!success || !Array.isArray(rawUrls)) {
    throw new Error(data.message || 'Failed to generate images');
  }

  // Ensure we have an array of strings
  const imageUrls = rawUrls.map((item: any) => 
    typeof item === 'string' ? item : (item.url || item.imageUrl || "")
  ).filter(Boolean);

  if (imageUrls.length === 0 && success) {
     // If API reported success but gave no URLs, it's effectively a failure for the UI
     throw new Error("No images were returned by the AI provider.");
  }

  return { imageUrls, sessionId };
}

export async function saveAiGeneratedImage(
  imageUrl: string,
  prompt: string,
  sessionId: string,
  metadata?: { altText?: string; description?: string; tag?: string }
): Promise<UploadedFile> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  const params = new URLSearchParams();
  params.append('imageUrl', imageUrl);
  params.append('prompt', prompt);
  const form = new FormData();
  form.append('sessionId', sessionId);

  if (metadata?.altText) params.append('altText', metadata.altText);
  if (metadata?.description) params.append('description', metadata.description);
  if (metadata?.tag) params.append('tag', metadata.tag);

  const url = `${API_BASE_URL}/api/files/upload?${params.toString()}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: form,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Save failed (${res.status})`);
  }

  const data = await res.json();
  let payload = (data && data.data) ? data.data : data;
  if (payload.id) {
    payload = { ...payload, fileId: payload.id };
  }
  return payload as UploadedFile;
}
