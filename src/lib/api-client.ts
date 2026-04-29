export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || '';

type JsonValue = Record<string, unknown> | unknown[] | string | number | boolean | null;

export class ApiError extends Error {
  status: number;
  data: unknown;
  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export async function apiGet<TResponse = unknown>(path: string, init?: RequestInit): Promise<TResponse> {
  const authHeader = getAuthHeader();
  const res = await fetch(`${API_BASE_URL}/api${path}`, {
    method: 'GET',
    headers: {
      ...(authHeader ? { Authorization: authHeader } : {}),
      ...(init && init.headers ? init.headers : {}),
    },
    ...init,
  });

  const text = await res.text();
  const data = safeParseJson(text);

  if (!res.ok) {
    const message = (data && typeof data === 'object') ? ((data as any).message || (data as any).error) : `Request failed (${res.status})`;
    throw new ApiError(String(message), res.status, data);
  }
  return data as TResponse;
}

export async function apiPost<TResponse = unknown>(path: string, body: JsonValue, init?: RequestInit): Promise<TResponse> {
  const authHeader = getAuthHeader();
  const res = await fetch(`${API_BASE_URL}/api${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(authHeader ? { Authorization: authHeader } : {}),
      ...(init && init.headers ? init.headers : {}),
    },
    body: body != null ? JSON.stringify(body) : undefined,
    ...init,
  });

  const text = await res.text();
  const data = safeParseJson(text);

  if (!res.ok) {
    const message = (data && typeof data === 'object') ? ((data as any).message || (data as any).error) : `Request failed (${res.status})`;
    throw new ApiError(String(message), res.status, data);
  }

  // Check for business logic errors in successful HTTP responses
  if (data && typeof data === 'object' && 'success' in data) {
    const responseData = data as any;
    if (responseData.success === false) {
      const message = responseData.message || responseData.error || 'Request failed';
      throw new ApiError(String(message), res.status, data);
    }
  }

  // Special handling for forgot-password: treat inactive user messages as errors even when success === true
  if (typeof path === 'string' && path.includes('/auth/forgot-password')) {
    if (data && typeof data === 'object') {
      const rawMsg: unknown = (data as any).message ?? (data as any).data;
      if (typeof rawMsg === 'string') {
        const m = rawMsg.toLowerCase();
        const indicatesInactive =
          m.includes('not active') ||
          m.includes('inactive') ||
          m.includes('deactivated') ||
          m.includes('disabled') ||
          m.includes('blocked');
        if (indicatesInactive) {
          throw new ApiError(String(rawMsg), res.status, data);
        }
      }
    }
  }

  return data as TResponse;
}

export async function apiPut<TResponse = unknown>(path: string, body: JsonValue, init?: RequestInit): Promise<TResponse> {
  const authHeader = getAuthHeader();
  const res = await fetch(`${API_BASE_URL}/api${path}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...(authHeader ? { Authorization: authHeader } : {}),
      ...(init && init.headers ? init.headers : {}),
    },
    body: body != null ? JSON.stringify(body) : undefined,
    ...init,
  });

  const text = await res.text();
  const data = safeParseJson(text);

  if (!res.ok) {
    const message = (data && typeof data === 'object') ? ((data as any).message || (data as any).error) : `Request failed (${res.status})`;
    throw new ApiError(String(message), res.status, data);
  }
  return data as TResponse;
}

export async function apiPostForm<TResponse = unknown>(path: string, formData: FormData, init?: RequestInit): Promise<TResponse> {
  const authHeader = getAuthHeader();
  const res = await fetch(`${API_BASE_URL}/api${path}`, {
    method: 'POST',
    headers: {
      ...(authHeader ? { Authorization: authHeader } : {}),
      ...(init && init.headers ? init.headers : {}),
    },
    body: formData,
    ...init,
  });

  const text = await res.text();
  const data = safeParseJson(text);

  if (!res.ok) {
    const message = (data && typeof data === 'object') ? ((data as any).message || (data as any).error) : `Request failed (${res.status})`;
    throw new ApiError(String(message), res.status, data);
  }
  return data as TResponse;
}

export async function apiDelete<TResponse = unknown>(path: string, init?: RequestInit): Promise<TResponse> {
  const authHeader = getAuthHeader();
  const res = await fetch(`${API_BASE_URL}/api${path}`, {
    method: 'DELETE',
    headers: {
      ...(authHeader ? { Authorization: authHeader } : {}),
      ...(init && init.headers ? init.headers : {}),
    },
    ...init,
  });

  const text = await res.text();
  const data = safeParseJson(text);

  if (!res.ok) {
    const message = (data && typeof data === 'object') ? ((data as any).message || (data as any).error) : `Request failed (${res.status})`;
    throw new ApiError(String(message), res.status, data);
  }
  return data as TResponse;
}

function safeParseJson(text: string): any {
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return text;
  }
}

function getAuthHeader(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|; )authToken=([^;]*)/);
  const token = match ? decodeURIComponent(match[1]) : null;
  return token ? `Bearer ${token}` : null;
}


