import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api-client';

export type CourseDto = {
  id: string;
  title: string;
  description?: string;
  status?: string;
  [key: string]: unknown;
};

export async function listCourses(): Promise<CourseDto[]> {
  return apiGet<CourseDto[]>('/courses');
}

export async function createCourse(payload: Partial<CourseDto>): Promise<CourseDto> {
  return apiPost<CourseDto>('/courses', payload);
}

export async function updateCourse(id: string, payload: Partial<CourseDto>): Promise<CourseDto> {
  return apiPut<CourseDto>(`/courses/${id}`, payload);
}

export async function deleteCourse(id: string): Promise<{ success: boolean } | void> {
  return apiDelete<{ success: boolean }>(`/courses/${id}`);
}


