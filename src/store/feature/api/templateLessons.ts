import { apiGet, apiPost, apiDelete, apiPut } from '@/lib/api-client';
import { getAuthTokenCookie } from '@/lib/auth';

export type TemplateLessonBlockDto = {
  id?: string;
  type: string;
  content: any;
  [key: string]: unknown;
};

export type TemplateLessonDto = {
  id?: string;
  moduleId: string;
  title: string;
  blocks?: TemplateLessonBlockDto[];
  description?: string | null;
  orderIndex?: number;
  status?: string;
  [key: string]: unknown;
};

type LessonsByModuleResponse = {
  success: boolean;
  status: number;
  message?: string;
  data: TemplateLessonDto[];
  count?: number;
};

type LessonWrapperResponse = {
  success: boolean;
  status: number;
  message?: string;
  data: TemplateLessonDto;
};

export async function getTemplateLessonsByModuleId(moduleId: string): Promise<TemplateLessonDto[]> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');
  const wrapper = await apiGet<LessonsByModuleResponse>(`/course-templates/modules/${encodeURIComponent(moduleId)}/lessons`);
  return Array.isArray((wrapper as any)?.data) ? ((wrapper as any).data as TemplateLessonDto[]) : [];
}

export async function createTemplateLesson(moduleId: string, payload: Omit<TemplateLessonDto, 'id'>): Promise<TemplateLessonDto> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');
  const res = await apiPost<TemplateLessonDto | LessonWrapperResponse>(`/course-templates/modules/${moduleId}/lessons`, payload);
  return (res as any)?.data ? ((res as any).data as TemplateLessonDto) : (res as TemplateLessonDto);
}

export async function deleteTemplateLesson(id: string): Promise<void> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');
  await apiDelete<void>(`/course-templates/template-lessons/${encodeURIComponent(id)}`);
}

// Fetch blocks for a template lesson
type TemplateBlocksResponse = {
  success: boolean;
  status: number;
  message?: string;
  data: Array<{
    id: string;
    type: string;
    content?: any;
    createdAt?: string;
    updatedAt?: string;
  }>;
  count?: number;
};

export async function getTemplateBlocksByLesson(lessonId: string, opts: { page?: number; size?: number } = {}) {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');
  const page = typeof opts.page === 'number' ? opts.page : 0;
  const size = typeof opts.size === 'number' ? opts.size : 100;
  const qs = new URLSearchParams();
  qs.set('page', String(page));
  qs.set('size', String(size));
  const wrapper = await apiGet<TemplateBlocksResponse>(`/course-templates/lessons/${encodeURIComponent(lessonId)}/blocks?${qs.toString()}`);
  const items = Array.isArray((wrapper as any)?.data) ? (wrapper as any).data : [];
  return items as Array<{ id: string; type: string; contentJson?: any; orderIndex?: number }>
}

export async function saveTemplateBlocks(lessonId: string, blocks: TemplateLessonBlockDto[]): Promise<{ success: boolean } | void> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');
  return apiPost<{ success: boolean } | void>(`/course-templates/lessons/${encodeURIComponent(lessonId)}/blocks`, { blocks } as any);
}
// Bulk update template lesson blocks (PUT)
export async function updateTemplateBlocks(lessonId: string, blocks: Array<{ id?: string; type: string; content?: any; orderIndex?: number }>) {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');
  return apiPut<any>(`/course-templates/lessons/${encodeURIComponent(lessonId)}/blocks`, { blocks });
}

export async function deleteTemplateBlock(blockId: string): Promise<void> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');
  await apiDelete<void>(`/course-templates/template-blocks/${encodeURIComponent(blockId)}`);
}
export async function getTemplateLessonById(id: string): Promise<TemplateLessonDto | null> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');
  const wrapper = await apiGet<LessonWrapperResponse>(`/course-templates/template-lessons/${encodeURIComponent(id)}`);
  return (wrapper as any)?.data ? ((wrapper as any).data as TemplateLessonDto) : null;
}