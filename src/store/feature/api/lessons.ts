import { apiGet, apiPost, apiDelete } from '@/lib/api-client';
import { getAuthTokenCookie } from '@/lib/auth';

export type LessonBlockDto = {
  id?: string;
  type: string;
  content: any;
  [key: string]: unknown;
};

export type LessonDto = {
  id?: string;
  moduleId: string;
  title: string;
  blocks?: LessonBlockDto[]; // optional for scratch creation
  description?: string | null;
  orderIndex?: number;
  status?: string;
  [key: string]: unknown;
};

export type LessonMetaDto = {
  id: string;
  title: string;
  moduleId?: string;
  courseId?: string;
  [key: string]: unknown;
};

type LessonsByModuleResponse = {
  success: boolean;
  status: number;
  message?: string;
  data: LessonDto[];
  count?: number;
};

type LessonWrapperResponse = {
  success: boolean;
  status: number;
  message?: string;
  data: LessonDto;
};

type LessonMetaWrapperResponse = {
  success: boolean;
  status: number;
  message?: string;
  data: LessonMetaDto;
};

type SaveAsTemplateResponse = {
  success: boolean;
  status: number;
  message?: string;
  data?: { templateId: string } | null;
  templateId?: string; // some APIs may return at top-level
};

export async function getLessonById(id: string): Promise<LessonMetaDto | null> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');
  const wrapper = await apiGet<LessonMetaWrapperResponse>(`/lessons/${encodeURIComponent(id)}`);
  return (wrapper as any)?.data ? ((wrapper as any).data as LessonMetaDto) : null;
}

export async function getLessonsByModuleId(moduleId: string): Promise<LessonDto[]> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  const wrapper = await apiGet<LessonsByModuleResponse>(`/lessons/module/${encodeURIComponent(moduleId)}`);
  return Array.isArray((wrapper as any)?.data) ? ((wrapper as any).data as LessonDto[]) : [];
}

export async function createLessonFromTemplateApi(payload: { moduleId: string; templateId: string; title?: string }): Promise<LessonDto> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  // Use the API endpoint from the documentation: /lesson-templates/{templateLessonId}/create
  const res = await apiPost<LessonDto | LessonWrapperResponse>(`/lesson-templates/${encodeURIComponent(payload.templateId)}/create`, {
    moduleId: payload.moduleId,
    title: payload.title || '',
  });
  return (res as any)?.data ? ((res as any).data as LessonDto) : (res as LessonDto);
}

export async function createLesson(payload: Omit<LessonDto, 'id'>): Promise<LessonDto> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  const res = await apiPost<LessonDto | LessonWrapperResponse>(`/lessons`, payload);
  return (res as any)?.data ? ((res as any).data as LessonDto) : (res as LessonDto);
}

export async function deleteLesson(id: string): Promise<void> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  await apiDelete<void>(`/lessons/${encodeURIComponent(id)}`);
}

export async function cloneLessonApi(id: string): Promise<LessonDto> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  const res = await apiPost<LessonDto | LessonWrapperResponse>(`/lessons/clone/${encodeURIComponent(id)}`, {});
  return (res as any)?.data ? ((res as any).data as LessonDto) : (res as LessonDto);
}

export async function saveLessonAsTemplateApi(payload: { lessonId: string; name: string; description: string }): Promise<{ templateId?: string } | void> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  // New endpoint for creating lesson templates
  // POST /api/lesson-templates with { lessonId, name, description }
  const res = await apiPost<unknown>(`/lesson-templates`, payload);
  // Some backends may return { templateId } or a data wrapper; we keep it permissive
  const templateId = (res as any)?.templateId || (res as any)?.data?.templateId;
  return templateId ? { templateId } : undefined;
}
export async function reorderLessonsApi(payload: { lessonOrder: Record<string, number> }): Promise<void> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  await apiPost<void>('/lessons/reorder', payload, { method: 'PUT' });
}