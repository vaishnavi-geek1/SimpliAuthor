import { apiGet } from '@/lib/api-client';

export type LessonTemplateDto = {
  id: string;
  moduleId?: string | null;
  title: string;
  orderIndex?: number | null;
  workspaceId?: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
};

type ListLessonTemplatesWrapper = {
  success?: boolean;
  status?: number;
  message?: string;
  data?: LessonTemplateDto[];
  count?: number;
};

export async function listLessonTemplates(): Promise<LessonTemplateDto[]> {
  const res = await apiGet<ListLessonTemplatesWrapper | LessonTemplateDto[]>('/lesson-templates');
  if (Array.isArray(res)) return res as LessonTemplateDto[];
  const wrapper = res as ListLessonTemplatesWrapper;
  return Array.isArray(wrapper?.data) ? (wrapper.data as LessonTemplateDto[]) : [];
}


