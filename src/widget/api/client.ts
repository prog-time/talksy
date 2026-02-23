import type { Comment, AuthTokens } from '../types.js';

const API_URL = window.__COMMENTS_API_URL__ || '';

export const parseToken = (token: string): { userId: string; role: string; displayName: string; avatarUrl: string | null } | null => {
  try {
    const payload = token.split('.')[1];
    if (!payload) return null;
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    const data = JSON.parse(json) as Record<string, unknown>;
    if (typeof data.userId !== 'string' || typeof data.role !== 'string') return null;
    return {
      userId: data.userId,
      role: data.role,
      displayName: typeof data.displayName === 'string' ? data.displayName : 'Anonymous',
      avatarUrl: typeof data.avatarUrl === 'string' ? data.avatarUrl : null,
    };
  } catch {
    return null;
  }
};

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
  }
}

const handleResponse = async <T>(res: Response): Promise<T> => {
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    // Our format: { error: { message } }
    // Fastify validation format: { statusCode, error: string, message }
    const message =
      (body?.error && typeof body.error === 'object' && typeof body.error.message === 'string'
        ? body.error.message
        : null) ??
      (typeof body?.message === 'string' ? body.message : null) ??
      res.statusText ??
      'Request failed';
    throw new ApiError(message, res.status);
  }
  const json = await res.json();
  return json.data;
};

interface SiteInfo {
  id: string;
  slug: string;
  name: string;
}

export const getTelegramAuthUrl = (): string => `${API_URL}/api/auth/telegram`;
export const getVKAuthUrl = (state: string): string => `${API_URL}/api/auth/vk?state=${encodeURIComponent(state)}`;

export interface AuthProviders {
  telegram: boolean;
  vk: boolean;
}

export const getProviders = (): Promise<AuthProviders> =>
  fetch(`${API_URL}/api/auth/providers`).then((res) => handleResponse<AuthProviders>(res));

export const api = {
  resolveSite: (slug: string): Promise<SiteInfo> =>
    fetch(`${API_URL}/api/sites/${slug}`).then((res) =>
      handleResponse<SiteInfo>(res),
    ),

  getComments: (siteId: string, pageId?: string | null, token?: string | null): Promise<Comment[]> => {
    const params = new URLSearchParams({ siteId });
    if (pageId) params.set('pageId', pageId);
    return fetch(`${API_URL}/api/comments?${params}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }).then((res) => handleResponse<Comment[]>(res));
  },

  postComment: (body: string, siteId: string, pageId: string | null, token: string, parentId?: string): Promise<Comment> =>
    fetch(`${API_URL}/api/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ body, siteId, ...(pageId && { pageId }), ...(parentId && { parentId }) }),
    }).then((res) => handleResponse<Comment>(res)),

  voteComment: (commentId: string, value: number, token: string): Promise<{ score: number }> =>
    fetch(`${API_URL}/api/comments/${commentId}/vote`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ value }),
    }).then((res) => handleResponse<{ score: number }>(res)),

  login: (email: string, password: string): Promise<AuthTokens> =>
    fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }).then((res) => handleResponse<AuthTokens>(res)),

  register: (
    email: string,
    password: string,
    displayName: string,
  ): Promise<{ userId: string }> =>
    fetch(`${API_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, displayName }),
    }).then((res) => handleResponse<{ userId: string }>(res)),

  deleteComment: (commentId: string, token: string): Promise<void> =>
    fetch(`${API_URL}/api/comments/${commentId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }).then((res) => handleResponse<void>(res).then(() => undefined)),

  updateComment: (commentId: string, body: string, token: string): Promise<Comment> =>
    fetch(`${API_URL}/api/comments/${commentId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ body }),
    }).then((res) => handleResponse<Comment>(res)),

  pollAuthToken: (state: string): Promise<AuthTokens | null> => {
    const url = `${API_URL}/api/auth/poll/${encodeURIComponent(state)}`;
    console.log('[OAuth] Fetching:', url);
    return fetch(url)
      .then((res) => {
        console.log('[OAuth] Poll response status:', res.status);
        return res.ok ? handleResponse<AuthTokens>(res) : null;
      })
      .catch((err) => {
        console.error('[OAuth] Poll fetch error:', err);
        return null;
      });
  },
};
