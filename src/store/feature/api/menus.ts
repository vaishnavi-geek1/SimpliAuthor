import { apiGet } from '@/lib/api-client';

export type MenuItemDto = {
  id: string;
  label: string;
  path?: string;
  icon?: string;
  children?: MenuItemDto[];
  [key: string]: unknown;
};

type MenuAllResponse = {
  success?: boolean;
  status?: number;
  message?: string;
  data?: MenuItemDto[];
} | MenuItemDto[];

export async function listAllMenus(): Promise<MenuItemDto[]> {
  const result = await apiGet<MenuAllResponse>('/api/menu/all');
  if (Array.isArray(result)) return result;
  const data = (result && (result as any).data) ? (result as any).data : [];
  return Array.isArray(data) ? data as MenuItemDto[] : [];
}


