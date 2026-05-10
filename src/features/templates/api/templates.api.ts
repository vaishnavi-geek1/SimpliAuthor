import { apiGet, apiPut, apiDelete } from '@/lib/api-client';

export type ListTemplatesParams = {
  page?: number;
  size?: number;
  search?: string; // legacy; prefer query
  query?: string;
  authorId?: string;
  sortBy?: 'newest' | 'oldest' | 'name_asc' | 'name_desc';
};

export type TemplateDto = {
  id: string;
  name: string;
  description?: string;
  type?: string;
  createdAt?: string;
  updatedAt?: string;
  createdByUserId?: string;
  createdByName?: string;
  authorId?: string; // mirrors backend createdBy for filtering
  language?: string;
};

type TemplatesApiSuccess = {
  success?: boolean;
  message?: string;
  data?: any[];
  count?: number;
};

function mapToTemplateDto(raw: any): TemplateDto {
  return {
    id: String(raw?.id ?? raw?.templateId ?? raw?.uuid ?? ''),
    name: String(raw?.name ?? raw?.templateName ?? 'Untitled'),
    description: typeof raw?.description === 'string' ? raw.description : '',
    type: typeof raw?.type === 'string' ? raw.type : (typeof raw?.category === 'string' ? raw.category : undefined),
    createdAt: raw?.createdAt ?? raw?.created_at ?? undefined,
    updatedAt: raw?.updatedAt ?? raw?.updated_at ?? undefined,
    createdByUserId: raw?.createdByUser?.userId || raw?.createdBy || undefined,
    createdByName: raw?.createdByUser
      ? ([raw.createdByUser.firstName, raw.createdByUser.lastName].filter(Boolean).join(' ') || raw.createdByUser.email)
      : undefined,
    authorId: raw?.createdBy || undefined,
    language: typeof raw?.language === 'string' ? raw.language : undefined,
  };
}

export async function listTemplatesPaged(params: ListTemplatesParams = {}): Promise<{ items: TemplateDto[]; total: number; page: number; size: number; }> {
  const page = typeof params.page === 'number' ? params.page : 0;
  const size = typeof params.size === 'number' ? params.size : 12;
  const search = params.search ?? '';
  const query = params.query ?? '';
  const authorId = params.authorId ?? '';
  const sortBy = params.sortBy ?? '';
  const qs = new URLSearchParams();
  qs.set('page', String(page));
  qs.set('size', String(size));
  if (search) qs.set('search', search);
  if (query) qs.set('search', query);
  if (authorId) qs.set('authorId', authorId);
  if (sortBy) qs.set('sortBy', sortBy);

  const res = await apiGet<TemplatesApiSuccess | any>(`/course-templates?${qs.toString()}`);

  const dataArray: any[] = Array.isArray((res as any)?.data) ? (res as any).data : (Array.isArray(res) ? res : []);
  const items = dataArray.map(mapToTemplateDto);
  const total = typeof (res as any)?.count === 'number' ? Number((res as any).count) : items.length;
  return { items, total, page, size };
}
type TemplateByIdResponse = {
  success: boolean;
  status: number;
  message?: string;
  data: TemplateDto;
};
export async function getTemplateById(id: string): Promise<TemplateDto | null> {
  const wrapper = await apiGet<TemplateByIdResponse>(`/course-templates/${id}`);
  return (wrapper && (wrapper as any).data) ? (wrapper as any).data as TemplateDto : null;
}
export async function updateTemplate(id: string, payload: Partial<TemplateDto>): Promise<TemplateDto> {
  return apiPut<TemplateDto>(`/course-templates/${id}`, payload);
}
export async function deleteTemplate(id: string): Promise<void> {
  await apiDelete<void>(`/course-templates/${id}`);
}
