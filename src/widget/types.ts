export type CommentStatus = 'VISIBLE' | 'HIDDEN' | 'DELETED';

export interface UserPublic {
  id: string;
  displayName: string;
  avatarUrl?: string;
  role?: string;
}

export interface Comment {
  id: string;
  body: string;
  siteId: string;
  userId: string;
  parentId?: string | null;
  status: CommentStatus;
  createdAt: string;
  updatedAt: string;
  user?: UserPublic;
  replies?: Comment[];
  score?: number;
  userVote?: number | null;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

declare global {
  interface Window {
    __COMMENTS_API_URL__: string;
    __COMMENTS_SITE_ID__: string;
    __COMMENTS_PAGE_ID__: string;
  }
}
