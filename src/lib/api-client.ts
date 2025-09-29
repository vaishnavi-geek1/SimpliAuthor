export const API_BASE_URL = 'https://simplicourseapi.ourdemoapps.com';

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

export async function apiPost<TResponse = unknown>(path: string, body: JsonValue, init?: RequestInit): Promise<TResponse> {
  const res = await fetch(`${API_BASE_URL}/api/${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(init && init.headers ? init.headers : {}),
    },
    body: body != null ? JSON.stringify(body) : undefined,
    ...init,
  });

  const text = await res.text();
  const data = safeParseJson(text);

  if (!res.ok) {
    const message = (data && typeof data === 'object' && 'message' in (data as any)) ? (data as any).message : `Request failed (${res.status})`;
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


