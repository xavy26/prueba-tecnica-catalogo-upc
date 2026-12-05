import { API_URL, JWT_SECRET } from './config';
import { clearToken, getToken } from './session';
import type { Category, Product, ProductInput, SubCategory } from './types';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly messages: string[],
    public readonly detail?: string,
  ) {
    super(messages.join(' · '));
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT';
  /** Campos del producto. En POST/PUT el token viaja en el body (campo `token`). */
  body?: object;
  /** false solo en el login: todavía no hay token. */
  authenticated?: boolean;
}

/**
 * Reglas del PDF:
 * - Toda petición lleva X-Jwt-Secret (incluido el login).
 * - GET: el token va en Authorization: Bearer.
 * - Crear/editar: el token va en el body junto con los campos del producto.
 */
async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, authenticated = true } = options;
  const token = authenticated ? getToken() : null;
  const headers: Record<string, string> = { 'X-Jwt-Secret': JWT_SECRET };
  let payload: string | undefined;

  if (method === 'GET') {
    if (token) headers.Authorization = `Bearer ${token}`;
  } else {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify({ ...body, token });
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { method, headers, body: payload });
  } catch {
    throw new ApiError(0, [`No se pudo conectar con la API en ${API_URL}`]);
  }

  const data: unknown = await response.json().catch(() => null);
  if (response.ok) return data as T;

  const err = (data ?? {}) as { message?: string | string[]; detail?: string | null };
  const messages = Array.isArray(err.message)
    ? err.message
    : [err.message || `Error ${response.status}`];

  // Sesión vencida o token inválido: se descarta y RequireAuth lleva al login.
  if (response.status === 401 && authenticated) clearToken();

  throw new ApiError(response.status, messages, err.detail ?? undefined);
}

export const api = {
  login: (username: string, password: string) =>
    request<{ accessToken: string }>(
      `/auth/login?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`,
      { authenticated: false },
    ),
  listProducts: () => request<Product[]>('/products'),
  getProduct: (id: number | string) => request<Product>(`/products/${id}`),
  createProduct: (input: ProductInput) =>
    request<Product>('/products', { method: 'POST', body: input }),
  updateProduct: (id: number, input: ProductInput) =>
    request<Product>(`/products/${id}`, { method: 'PUT', body: input }),
  /** El PDF pide eliminar con GET /products/:id/delete; un GET no tiene body, el token va en Bearer. */
  deleteProduct: (id: number) => request<{ id: number; deleted: true }>(`/products/${id}/delete`),
  listCategories: () => request<Category[]>('/categories'),
  listSubCategories: (categoryCode: string) =>
    request<SubCategory[]>(`/categories/${encodeURIComponent(categoryCode)}/subcategories`),
};
