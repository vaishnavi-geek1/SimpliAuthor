import { apiPost } from '@/lib/api-client';

export type GenerateTextPayload = {
  prompt: string;
  wordCount?: number;
  context?: string;
};

export type GenerateTextResponse = {
  summary: any;
  text: string;
  contentType?: string;
};

export async function generateAiText(payload: GenerateTextPayload): Promise<GenerateTextResponse> {
  type Wrapper = {
    success?: boolean;
    status?: number;
    message?: string;
    data?: { content?: string; contentType?: string } | null;
  } | { text?: string; contentType?: string };

  const res = await apiPost<Wrapper>('/api/ai/text', payload);
  if (res && typeof (res as any).text === 'string') {
    const r = res as any;
    return { summary: undefined, text: r.text, contentType: r.contentType };
  }
  const data = (res as any)?.data;
  const content = data?.content ?? '';
  const contentType = data?.contentType;
  return { summary: undefined, text: String(content ?? ''), contentType };
}


