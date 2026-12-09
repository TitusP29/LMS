import { getAccessToken } from './supabase';

const API_BASE_URL = (
  (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:5000'
).replace(/\/+$/, '');

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Typed HTTP client for the Intergrid LMS Express API.
 * Automatically attaches the Supabase Bearer JWT when available.
 */
export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = await getAccessToken();
  const headers = new Headers(options.headers);

  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  try {
    const res = await fetch(`${API_BASE_URL}${normalizedPath}`, {
      ...options,
      headers,
    });
    const payload = (await res.json()) as ApiResponse<T>;
    if (!res.ok) {
      return {
        success: false,
        error: payload.error || `Request failed with status ${res.status}`,
      };
    }
    return payload;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Network error';
    return { success: false, error: message };
  }
}
