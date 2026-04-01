import { appConfig } from '@/config';

export function resolveApiUrl(relativePath: string): string {
  const base = appConfig.apiBaseUrl.replace(/\/$/, '');
  const p = relativePath.startsWith('/') ? relativePath : `/${relativePath}`;
  if (typeof window === 'undefined') return `${base}${p}`;
  return `${window.location.origin}${base}${p}`;
}
