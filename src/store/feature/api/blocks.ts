import { apiGet, apiPost } from '@/lib/api-client';
import { getAuthTokenCookie } from '@/lib/auth';

export type ServerBlock = {
  id: string;
  type: 'TITLE' | 'TEXT' | 'IMAGE' | 'VIDEO' | 'QUIZ' | 'SUMMARY';
  content: Record<string, any>;
  orderIndex: number;
};

type BlocksByLessonResponse = {
  success: boolean;
  status: number;
  message?: string;
  data: ServerBlock[];
  count?: number;
};

export async function getBlocksByLesson(lessonId: string, params: { page?: number; size?: number; sortBy?: string; sortDir?: 'asc' | 'desc' } = {}): Promise<ServerBlock[]> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');
  const { page = 0, size = 100, sortBy = 'orderIndex', sortDir = 'asc' } = params;
  const qs = new URLSearchParams({ page: String(page), size: String(size), sortBy, sortDir });
  const wrapper = await apiGet<BlocksByLessonResponse>(`/blocks/lesson/${encodeURIComponent(lessonId)}?${qs.toString()}`);
  return Array.isArray((wrapper as any)?.data) ? ((wrapper as any).data as ServerBlock[]) : [];
}

export async function saveBlocks(blocks: ServerBlock[]): Promise<{ success: boolean } | void> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');
  return apiPost<{ success: boolean } | void>(`/post`, blocks as any);
} 