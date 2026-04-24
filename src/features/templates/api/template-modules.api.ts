import { apiDelete, apiGet, apiPost, apiPut } from '@/lib/api-client';
import { getAuthTokenCookie } from '@/lib/auth';

export type TemplateModuleDto = {
  id?: string;
  title: string;
  description?: string | null;
  courseId: string; // templateId in this context
  orderIndex: number;
  status?: 'DRAFT' | 'PUBLISHED';
  [key: string]: unknown;
};

type ModulesByTemplateResponse = {
  success: boolean;
  status: number;
  message?: string;
  data: TemplateModuleDto[];
  count?: number;
};

type ModuleWrapperResponse = { success: boolean; data: TemplateModuleDto };

export async function getModulesByTemplateId(templateId: string): Promise<TemplateModuleDto[]> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');
  const wrapper = await apiGet<ModulesByTemplateResponse>(`/course-templates/${encodeURIComponent(templateId)}/modules?size=50`);
  return Array.isArray((wrapper as any)?.data) ? (wrapper as any).data as TemplateModuleDto[] : [];
}

export async function getTemplateModuleById(moduleId: string): Promise<TemplateModuleDto> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');
  const wrapper = await apiGet<ModuleWrapperResponse>(`/course-templates/template-modules/${encodeURIComponent(moduleId)}`);
  return (wrapper as any)?.data as TemplateModuleDto;
}

export async function createTemplateModule(templateId: string, payload: Omit<TemplateModuleDto, 'id'>): Promise<TemplateModuleDto> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');
  return apiPost<TemplateModuleDto>(`/course-templates/${templateId}/modules`, payload);
}

export async function updateTemplateModule(id: string, payload: Partial<TemplateModuleDto>): Promise<TemplateModuleDto> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');
  return apiPut<TemplateModuleDto>(`/course-templates/template-modules/${encodeURIComponent(id)}`, payload);
}

export async function deleteTemplateModule(id: string): Promise<void> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');
  await apiDelete<void>(`/course-templates/template-modules/${encodeURIComponent(id)}`);
}

