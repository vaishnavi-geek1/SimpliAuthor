import { apiGet, apiPut, apiDelete } from '@/lib/api-client';

export type ListTemplatesParams = {
  page?: number;
  size?: number;
  search?: string;
};

export type TemplateDto = {
  id: string;
  name: string;
  description?: string;
  type?: string;
  createdAt?: string;
  updatedAt?: string;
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
  };
}

export async function listTemplatesPaged(params: ListTemplatesParams = {}): Promise<{ items: TemplateDto[]; total: number; page: number; size: number; }>
{
  const page = typeof params.page === 'number' ? params.page : 0;
  const size = typeof params.size === 'number' ? params.size : 12;
  const search = params.search ?? '';
  const qs = new URLSearchParams();
  qs.set('page', String(page));
  qs.set('size', String(size));
  if (search) qs.set('search', search);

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
