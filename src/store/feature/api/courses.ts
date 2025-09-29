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

export type ListCoursesParams = {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
};

type ListCoursesResponse = {
  success: boolean;
  status: number;
  message?: string;
  data: CourseDto[];
  count?: number;
};

export async function listCoursesPaged(params: ListCoursesParams = {}): Promise<{ items: CourseDto[]; total?: number; }> {
  const { page = 0, size = 10, sortBy = 'createdAt', sortDir = 'desc' } = params;
  const search = new URLSearchParams({ page: String(page), size: String(size), sortBy, sortDir });
  const wrapper = await apiGet<ListCoursesResponse>(`/courses?${search.toString()}`);
  const items = Array.isArray(wrapper?.data) ? wrapper.data : [];
  return { items, total: wrapper?.count };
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


