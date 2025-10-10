import { apiGet } from '@/lib/api-client';

export type MenuItemDto = {
  id: string;
  label: string; // normalized from API `name` or `label`
  path?: string;
  icon?: string;
  visible?: boolean; // present when API controls availability
  children?: MenuItemDto[];
  [key: string]: unknown;
};

type MenuResponse = {
  success?: boolean;
  status?: number;
  message?: string;
  data?: Array<{ id: string; name?: string; label?: string; visible?: boolean; [k: string]: unknown }>;
} | Array<{ id: string; name?: string; label?: string; visible?: boolean; [k: string]: unknown }>;

function normalizeItems(input: any[]): MenuItemDto[] {
  return (input || []).map((item: any) => ({
    id: String(item?.id ?? ''),
    label: String(item?.label ?? item?.name ?? ''),
    path: item?.path,
    icon: item?.icon,
    visible: typeof item?.visible === 'boolean' ? item.visible : undefined,
    children: Array.isArray(item?.children) ? normalizeItems(item.children) : undefined,
    ...item,
  } as MenuItemDto)).filter((i) => i.id && i.label);
}

export async function listAllMenus(): Promise<MenuItemDto[]> {
  // New endpoint provides menus filtered by role and subscription with `visible` flags
  const result = await apiGet<MenuResponse>('/api/menu/visible');
  if (Array.isArray(result)) return normalizeItems(result as any[]);
  const data = (result && (result as any).data) ? (result as any).data : [];
  return normalizeItems(Array.isArray(data) ? data as any[] : []);
}


