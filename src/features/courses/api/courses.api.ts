import {
  apiGet,
  apiPost,
  apiPut,
  apiDelete,
  API_BASE_URL,
} from "@/lib/api-client";
import { getAuthTokenCookie } from "@/lib/auth";

export type CourseDto = {
  id: string;
  title: string;
  description?: string;
  status?: string;
  language?: string;
  createdBy?: string;
  createdByName?: string;
  createdAt?: string;
  updatedAt?: string;
  updatedBy?: string;
  updatedByName?: string;
  generatedByAI?: boolean;
  profileImage?: string;
  modules?: any[];
  [key: string]: unknown;
};

function mapToCourseDto(raw: any): CourseDto {
  return {
    id: String(raw?.id ?? raw?.courseId ?? raw?.uuid ?? ''),
    title: String(raw?.title ?? raw?.name ?? raw?.courseName ?? 'Untitled Course'),
    description: typeof raw?.description === 'string' ? raw.description : '',
    status: typeof raw?.status === 'string' ? raw.status : undefined,
    language: typeof raw?.language === 'string' ? raw.language : undefined,
    createdBy: raw?.createdBy || undefined,
    createdByName: raw?.createdByName || undefined,
    createdAt: raw?.createdAt || raw?.created_at || undefined,
    updatedAt: raw?.updatedAt || raw?.updated_at || undefined,
    updatedBy: raw?.updatedBy || undefined,
    updatedByName: raw?.updatedByName || undefined,
    generatedByAI: !!raw?.generatedByAI,
    profileImage: raw?.profileImage || undefined,
    modules: Array.isArray(raw?.modules) ? raw.modules : undefined,
  };
}

export async function listCourses(): Promise<CourseDto[]> {
  return apiGet<CourseDto[]>("/courses");
}

export type ListCoursesParams = {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: "asc" | "desc";
  search?: string;
  language?: string;
  createdBy?: string;
};

type ListCoursesResponse = {
  success: boolean;
  status: number;
  message?: string;
  data: CourseDto[];
  count?: number;
};

export async function listCoursesPaged(
  params: ListCoursesParams = {}
): Promise<{ items: CourseDto[]; total?: number }> {
  const {
    page = 0,
    size = 10,
    sortBy = "createdAt",
    sortDir = "desc",
  } = params;
  const searchParams = new URLSearchParams({
    page: String(page),
    size: String(size),
    sortBy,
    sortDir,
  });
  if (params.search) searchParams.set("title", encodeURIComponent(params.search || ""));
  if (params.language) searchParams.set("language", encodeURIComponent(params.language || ""));
  if (params.createdBy) searchParams.set("userId", encodeURIComponent(params.createdBy || ""));

  const wrapper = await apiGet<ListCoursesResponse>(
    `/courses/search?${searchParams.toString()}`
  );
  const items = Array.isArray(wrapper?.data) ? wrapper.data : [];
  return { items, total: wrapper?.count };
}

type CourseByIdResponse = {
  success: boolean;
  status: number;
  message?: string;
  data: CourseDto;
};

export async function getCourseById(id: string): Promise<CourseDto | null> {
  const wrapper = await apiGet<CourseByIdResponse>(`/courses/${id}`);
  return wrapper && (wrapper as any).data
    ? mapToCourseDto((wrapper as any).data)
    : null;
}

export interface BlockDetailDto {
  id: string;
  type: string;
  [key: string]: unknown;
}

export interface LessonDetailDto {
  id: string;
  blocks: BlockDetailDto[];
  [key: string]: unknown;
}

export interface ModuleDetailDto {
  id: string;
  lessons: LessonDetailDto[];
  [key: string]: unknown;
}

export interface CourseDetailDto extends CourseDto {
  modules: ModuleDetailDto[];
}

type CourseDetailsResponse = {
  success: boolean;
  status: number;
  message?: string;
  data: CourseDetailDto;
};

export async function getCourseDetails(id: string): Promise<CourseDetailDto | null> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error("Not authenticated");

  const wrapper = await apiGet<CourseDetailsResponse>(`/courses/${encodeURIComponent(id)}/details`);
  if (wrapper && (wrapper as any).data) {
    const data = (wrapper as any).data;
    return {
      ...mapToCourseDto(data),
      modules: Array.isArray(data.modules) ? data.modules : [],
    } as CourseDetailDto;
  }
  return null;
}

export async function getModuleLessonsByCourseId(courseId: string): Promise<any[]> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error("Not authenticated");

  const wrapper = await apiGet<any>(`/courses/${encodeURIComponent(courseId)}/module-lessons`);

  // The API returns { data: { modules: [...] } }
  if (wrapper?.data?.modules && Array.isArray(wrapper.data.modules)) {
    return wrapper.data.modules;
  }

  // Fallback for flat array responses
  return Array.isArray(wrapper?.data) ? wrapper.data : [];
}

export async function createCourse(
  payload: Partial<CourseDto>
): Promise<CourseDto> {
  return apiPost<CourseDto>("/courses", payload);
}

export async function updateCourse(
  id: string,
  payload: Partial<CourseDto>
): Promise<CourseDto> {
  // Legacy JSON updater (kept for compatibility if needed)
  return apiPut<CourseDto>(`/courses/${id}`, payload);
}

export type UpdateCourseQueryArgs = {
  id: string;
  title?: string;
  description?: string;
  status?: string;
  language?: string;
};

// Preferred: send text fields as query parameters with empty/missing body
export async function updateCourseWithQuery(
  args: UpdateCourseQueryArgs
): Promise<CourseDto | void> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error("Not authenticated");

  const qs = new URLSearchParams();
  if (typeof args.title === "string") qs.set("title", args.title);
  if (typeof args.description === "string")
    qs.set("description", args.description);
  if (typeof args.status === "string") qs.set("status", args.status);
  if (typeof args.language === "string") qs.set("language", args.language);

  const url = `${API_BASE_URL}/api/courses/${args.id}${qs.toString() ? `?${qs.toString()}` : ""
    }`;
  const res = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed (${res.status})`);
  }

  return res.json();
}

export async function deleteCourse(
  id: string
): Promise<{ success: boolean } | void> {
  return apiDelete<{ success: boolean }>(`/courses/${id}`);
}

type CloneCourseResponse = {
  success: boolean;
  status: number;
  message?: string;
  data: CourseDto;
};

export async function cloneCourse(id: string): Promise<CourseDto | void> {
  const res = await apiPost<CloneCourseResponse | CourseDto>(
    `/courses/clone/${encodeURIComponent(id)}`,
    {}
  );
  return (res as any)?.data
    ? ((res as any).data as CourseDto)
    : (res as CourseDto);
}

// Create Course Template
export async function createCourseTemplate(payload: {
  courseId: string;
  name: string;
  description: string;
}): Promise<{ templateId?: string } | void> {
  const res = await apiPost<unknown>(`/course-templates`, payload);
  const templateId = (res as any)?.templateId || (res as any)?.data?.templateId;
  return templateId ? { templateId } : undefined;
}

export type CreateCourseArgs = {
  title: string;
  description?: string;
  language?: string; // e.g. 'en'
  status?: string; // default ACTIVE
  profileImageFile?: string | null;
};

export type CreateCourseFromTemplateArgs = {
  title: string;
  description?: string;
  language?: string; // e.g. 'en'
  status?: string; // default ACTIVE
  profileImageFile?: string | null;
  templateId: string;
};

export async function createCourseMultipart(
  args: CreateCourseArgs
): Promise<CourseDto | void> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error("Not authenticated");

  const form = new FormData();
  form.append("title", args.title);
  form.append("description", args.description ?? "");
  form.append("language", args.language ?? "en");
  form.append("status", args.status ?? "ACTIVE");
  if (args.profileImageFile) {
    form.append("profileImageFileId", args.profileImageFile);
  }

  const res = await fetch(`${API_BASE_URL}/api/courses`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: form,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed (${res.status})`);
  }

  return res.json();
}

export async function createCourseFromTemplateMultipart(
  args: CreateCourseFromTemplateArgs
): Promise<CourseDto | void> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error("Not authenticated");

  const form = new FormData();
  form.append("title", args.title);
  form.append("description", args.description ?? "");
  form.append("language", args.language ?? "en");
  form.append("templateId", args.templateId);
  if (args.profileImageFile) {
    form.append("profileImageFileId", args.profileImageFile);
  }

  const res = await fetch(`${API_BASE_URL}/api/courses/from-template`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: form,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed (${res.status})`);
  }

  return res.json();
}

export type UpdateCourseArgs = {
  id: string;
  title?: string;
  description?: string;
  language?: string;
  status?: string;
  profileImageFile?: string | null;
};

export async function updateCourseMultipart(
  args: UpdateCourseArgs
): Promise<CourseDto | void> {
  const token = getAuthTokenCookie();
  if (!token) throw new Error("Not authenticated");

  const form = new FormData();
  if (typeof args.title === "string") form.append("title", args.title);
  if (typeof args.description === "string")
    form.append("description", args.description);
  if (typeof args.language === "string") form.append("language", args.language);
  if (typeof args.status === "string") form.append("status", args.status);
  if (args.profileImageFile) {
    form.append("profileImageFileId", args.profileImageFile);
  }

  const url = `${API_BASE_URL}/api/courses/${args.id}`;
  const res = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: form,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed (${res.status})`);
  }

  return res.json();
}
