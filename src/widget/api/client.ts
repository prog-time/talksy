import type { Comment, AuthTokens } from '../types.js';

const API_URL = window.__COMMENTS_API_URL__ || '';

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
  }
}

const handleResponse = async <T>(res: Response): Promise<T> => {
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: { message: res.statusText } }));
    throw new ApiError(body.error?.message || 'Request failed', res.status);
  }
  const json = await res.json();
  return json.data;
};

interface SiteInfo {
  id: string;
  slug: string;
  name: string;
}

export const api = {
  resolveSite: (slug: string): Promise<SiteInfo> =>
    fetch(`${API_URL}/api/sites/${slug}`).then((res) =>
      handleResponse<SiteInfo>(res),
    ),

  getComments: (siteId: string, token?: string | null): Promise<Comment[]> =>
    fetch(`${API_URL}/api/comments?siteId=${siteId}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }).then((res) => handleResponse<Comment[]>(res)),

  postComment: (body: string, siteId: string, token: string, parentId?: string): Promise<Comment> =>
    fetch(`${API_URL}/api/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ body, siteId, ...(parentId && { parentId }) }),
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
};
