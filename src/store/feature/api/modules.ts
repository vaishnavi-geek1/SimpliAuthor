import { apiDelete, apiGet, apiPost, apiPut } from '@/lib/api-client';
import { getAuthTokenCookie } from '@/lib/auth';

export type ModuleDto = {
  id?: string;
  title: string;
  description?: string | null;
  courseId: string;
  orderIndex: number;
  status?: 'DRAFT' | 'PUBLISHED';
  [key: string]: unknown;
};

type ModulesByCourseResponse = {
  success: boolean;
  status: number;
  message?: string;
  data: ModuleDto[];
  count?: number;
};
export type ModuleCountDto = {
  moduleCount:number
};

type ModulesCountByCourseResponse = {
  success: boolean;
  status: number;
  message?: string;
  data: ModuleCountDto[];
  count?: number;
};

export async function getModulesByCourseId(courseId: string): Promise<ModuleDto[]> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  const wrapper = await apiGet<ModulesByCourseResponse>(`/modules/course/${encodeURIComponent(courseId)}?size=10`);
  return Array.isArray((wrapper as any)?.data) ? (wrapper as any).data as ModuleDto[] : [];
}
export async function getModuleById(moduleId: string): Promise<ModuleDto> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  const wrapper = await apiGet<{ success: boolean; data: ModuleDto }>(`/modules/${encodeURIComponent(moduleId)}`);
  return (wrapper as any)?.data as ModuleDto;
}
export async function getModulesCountByCourseId(courseId: string): Promise<ModuleCountDto> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  const wrapper = await apiGet<ModulesCountByCourseResponse>(`/courses/${encodeURIComponent(courseId)}/modules/count`);
  return (wrapper as any)?.data as ModuleCountDto;
}

export async function createModule(payload: Omit<ModuleDto, 'id'>): Promise<ModuleDto> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  return apiPost<ModuleDto>('/modules', payload);
}

export async function updateModule(id: string, payload: Partial<ModuleDto>): Promise<ModuleDto> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  return apiPut<ModuleDto>(`/modules/${encodeURIComponent(id)}`, payload);
} 
export async function deleteModule(id: string): Promise<void> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error('Not authenticated');

  await apiDelete<void>(`/modules/${encodeURIComponent(id)}`);
}