const TOKEN_STORAGE_KEY = 'intergrid_lms_token_v1';

const API_BASE_URL = (
  (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:5000'
).replace(/\/+$/, '');

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Typed HTTP client for the Intergrid LMS Express API.
 * Automatically attaches the JWT Bearer token when signed in.
 */
export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = getAuthToken();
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
      if (res.status === 401 && token) {
        setAuthToken(null);
      }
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
