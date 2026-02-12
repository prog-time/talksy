import React, { useState, useEffect, useCallback } from 'react';

import { api, ApiError } from './api/client.js';
import { CommentList } from './components/CommentList.js';
import { CommentForm } from './components/CommentForm.js';

import type { Comment } from './types.js';

const insertReply = (comments: Comment[], parentId: string, reply: Comment): Comment[] =>
  comments.map((c) => {
    if (c.id === parentId) {
      return { ...c, replies: [...(c.replies || []), reply] };
    }
    if (c.replies && c.replies.length > 0) {
      return { ...c, replies: insertReply(c.replies, parentId, reply) };
    }
    return c;
  });

const updateVoteInTree = (
  comments: Comment[],
  commentId: string,
  score: number,
  userVote: number | null,
): Comment[] =>
  comments.map((c) => {
    if (c.id === commentId) {
      return { ...c, score, userVote };
    }
    if (c.replies && c.replies.length > 0) {
      return { ...c, replies: updateVoteInTree(c.replies, commentId, score, userVote) };
    }
    return c;
  });

const countComments = (comments: Comment[]): number =>
  comments.reduce((sum, c) => sum + 1 + countComments(c.replies || []), 0);

export const App: React.FC = () => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem('cw_token'),
  );
  const [siteId, setSiteId] = useState<string | null>(null);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);

  const siteSlug = window.__COMMENTS_SITE_ID__ || '';

  // Resolve slug -> UUID, then load comments
  useEffect(() => {
    const init = async () => {
      try {
        const site = await api.resolveSite(siteSlug);
        setSiteId(site.id);

        const data = await api.getComments(site.id, token);
        setComments(data);
        setError(null);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load comments');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [siteSlug, token]);

  const logout = useCallback(() => {
    localStorage.removeItem('cw_token');
    setToken(null);
    setReplyingTo(null);
  }, []);

  const handleAddComment = useCallback(
    async (body: string) => {
      if (!token || !siteId) throw new Error('Not authenticated');

      try {
        const comment = await api.postComment(body, siteId, token, replyingTo ?? undefined);

        if (replyingTo) {
          setComments((prev) => insertReply(prev, replyingTo, comment));
          setReplyingTo(null);
        } else {
          setComments((prev) => [...prev, comment]);
        }
      } catch (err: unknown) {
        if (err instanceof ApiError && err.status === 401) {
          logout();
          setError('Session expired, please sign in again');
          return;
        }
        throw err;
      }
    },
    [siteId, token, replyingTo, logout],
  );

  const handleVote = useCallback(
    async (commentId: string, value: number) => {
      if (!token) return;

      try {
        const result = await api.voteComment(commentId, value, token);
        setComments((prev) => updateVoteInTree(prev, commentId, result.score, value === 0 ? null : value));
      } catch (err: unknown) {
        if (err instanceof ApiError && err.status === 401) {
          logout();
          setError('Session expired, please sign in again');
        }
      }
    },
    [token, logout],
  );

  // Simple login handler
  const handleLogin = useCallback(
    async (email: string, password: string) => {
      const tokens = await api.login(email, password);
      localStorage.setItem('cw_token', tokens.accessToken);
      setToken(tokens.accessToken);
    },
    [],
  );

  const totalCount = countComments(comments);

  return (
    <div className="cw-font-sans cw-max-w-4xl cw-mx-auto cw-bg-white cw-rounded-lg cw-p-6">
      {/* Header */}
      <div className="cw-flex cw-justify-between cw-items-center cw-mb-6">
        <h2 className="cw-text-2xl cw-font-semibold cw-text-gray-900">
          Comments ({totalCount})
        </h2>
        {token ? (
          <button
            type="button"
            onClick={logout}
            className="cw-text-[#00a8a8] cw-font-medium hover:cw-underline cw-bg-transparent cw-border-none cw-cursor-pointer"
          >
            Sign out
          </button>
        ) : (
          <span className="cw-text-[#00a8a8] cw-font-medium">Sign in</span>
        )}
      </div>

      {/* Comment form or login form */}
      {token ? (
        <div className="cw-mb-8 cw-pb-6 cw-border-b cw-border-gray-200">
          <CommentForm onSubmit={handleAddComment} />
        </div>
      ) : (
        <div className="cw-mb-8 cw-pb-6 cw-border-b cw-border-gray-200">
          <LoginForm onLogin={handleLogin} />
        </div>
      )}

      {error && (
        <div className="cw-text-red-500 cw-text-sm cw-mb-4">{error}</div>
      )}

      <CommentList
        comments={comments}
        loading={loading}
        onReply={token ? setReplyingTo : undefined}
        onCancelReply={() => setReplyingTo(null)}
        onSubmitReply={token ? handleAddComment : undefined}
        replyingTo={replyingTo}
        onVote={token ? handleVote : undefined}
      />
    </div>
  );
};

// Simple inline login form for MVP
interface LoginFormProps {
  onLogin: (email: string, password: string) => Promise<void>;
}

const LoginForm: React.FC<LoginFormProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setSubmitting(true);
    setError(null);

    try {
      await onLogin(email, password);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="cw-space-y-3">
      <p className="cw-text-sm cw-text-gray-500">Sign in to leave a comment</p>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        className="cw-w-full cw-border cw-border-gray-300 cw-rounded-md cw-px-4 cw-py-2 cw-text-sm focus:cw-outline-none focus:cw-border-[#00a8a8]"
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        className="cw-w-full cw-border cw-border-gray-300 cw-rounded-md cw-px-4 cw-py-2 cw-text-sm focus:cw-outline-none focus:cw-border-[#00a8a8]"
      />
      <button
        type="submit"
        disabled={!email || !password || submitting}
        className="cw-px-6 cw-py-2.5 cw-bg-[#00a8a8] cw-text-white cw-text-sm cw-rounded-md cw-font-semibold disabled:cw-opacity-50 disabled:cw-cursor-not-allowed hover:cw-bg-[#008f8f] cw-transition-colors"
      >
        {submitting ? 'Signing in...' : 'Sign in'}
      </button>
      {error && <p className="cw-text-red-500 cw-text-xs">{error}</p>}
    </form>
  );
};
