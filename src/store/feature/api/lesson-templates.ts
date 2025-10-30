import { apiGet, apiDelete, apiPut } from '@/lib/api-client';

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

export async function updateLessonTemplate(
  lessonId: string,
  payload: { title: string }
): Promise<LessonTemplateDto> {
  try {
   // console.log('API: Updating lesson template with ID:', lessonId);
   // console.log('API: Payload:', payload);
   // console.log('API: Full URL:', `/course-templates/template-lessons/${encodeURIComponent(lessonId)}`);
    
    const res = await apiPut<LessonTemplateDto | { data: LessonTemplateDto }>(
      `/course-templates/template-lessons/${encodeURIComponent(lessonId)}`,
      payload
    );
    return (res as any)?.data ? ((res as any).data as LessonTemplateDto) : (res as LessonTemplateDto);
  } catch (error: any) {
    console.error('API: Update error:', error);
    console.error('API: Error response:', error?.response?.data);
    
    // Re-throw with API error message if available
    if (error?.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw error;
  }
}

export async function deleteLessonTemplate(lessonId: string): Promise<void> {
  try {
   // console.log('API: Deleting lesson template with ID:', lessonId);
   // console.log('API: Encoded ID:', encodeURIComponent(lessonId));
   // console.log('API: Full URL:', `/course-templates/template-lessons/${encodeURIComponent(lessonId)}`);
    
    await apiDelete<void>(`/course-templates/template-lessons/${encodeURIComponent(lessonId)}`);
  } catch (error: any) {
    console.error('API: Delete error:', error);
    console.error('API: Error response:', error?.response?.data);
    
    // Re-throw with API error message if available
    if (error?.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw error;
  }
}


