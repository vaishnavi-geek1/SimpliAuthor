import { apiPost } from "@/lib/api-client";
import { API_BASE_URL } from "@/lib/api-client";

export type GenerateTextPayload = {
  prompt: string;
  wordCount?: number;
  context?: string;
  userText?: string;
  tone?: string;
  audience?: string;
  instructions?: string;
  provider?: string;
  fileIds?: string[];
};

export type GenerateTextResponse = {
  summary?: any;
  text: string;
  contentType?: string;
};

function getAuthHeader(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|; )authToken=([^;]*)/);
  const token = match ? decodeURIComponent(match[1]) : null;
  return token ? `Bearer ${token}` : null;
}

export async function generateAiText(
  payload: GenerateTextPayload
): Promise<GenerateTextResponse> {
  const url = `${API_BASE_URL}/api/ai/api/ai/text`;

  const body = {
    promptText: payload.prompt || "",
    userText: payload.userText ?? payload.context ?? "",
    aiTextMode: "generateTextAI",
    enhancementOptions: {
      tone: payload.tone ?? "",
      audience: payload.audience ?? "",
      instructions: payload.instructions ?? "",
    },
    wordCount: payload.wordCount ?? 0,
    context: payload.context ?? "",
    provider: payload.provider ?? "openai",
    fileIds: payload.fileIds ?? [],
  };

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const auth = getAuthHeader();
  if (auth) headers["Authorization"] = auth;

  const res = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let data: any;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    const msg =
      data && data.message ? data.message : `Request failed (${res.status})`;
    throw new Error(String(msg));
  }

  // The Java API may return multiple shapes; normalize to { text }
  if (data && typeof data === "object") {
    if (typeof data.text === "string")
      return { text: data.text, contentType: data.contentType };
    if (data.data && data.data.content)
      return {
        text: String(data.data.content),
        contentType: data.data.contentType,
      };
  }

  return { text: String(data ?? ""), contentType: undefined };
}
