export type CommentStatus = 'VISIBLE' | 'HIDDEN' | 'DELETED';
export type Role = 'USER' | 'ADMIN';

export interface JwtPayload {
  userId: string;
  email: string;
  role: Role;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface CreateCommentDto {
  body: string;
  siteId: string;
  pageId?: string;
  parentId?: string;
}

export interface UpdateCommentDto {
  body?: string;
}

export interface CreateCommentInput extends CreateCommentDto {
  userId: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  displayName: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface GetCommentsQuery {
  siteId: string;
  pageId?: string;
  page?: number;
  limit?: number;
}

export interface VoteCommentDto {
  value: number;
}

export interface GitHubUserProfile {
  githubId: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
}

export interface VKUserProfile {
  vkId: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
}

export interface TelegramAuthData {
  id: string;
  firstName: string;
  lastName?: string;
  username?: string;
  photoUrl?: string;
  authDate: number;
  hash: string;
}
