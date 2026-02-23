import React, { useState, useEffect, useCallback, useMemo } from 'react';

import { api, ApiError, parseToken } from './api/client.js';
import { CommentList } from './components/CommentList.js';
import { CommentForm } from './components/CommentForm.js';
import { AuthModal } from './components/AuthModal.js';
import { messages } from './i18n/messages.js';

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

const removeFromTree = (comments: Comment[], id: string): Comment[] =>
  comments
    .filter((c) => c.id !== id)
    .map((c) =>
      c.replies && c.replies.length > 0
        ? { ...c, replies: removeFromTree(c.replies, id) }
        : c,
    );

const updateBodyInTree = (comments: Comment[], id: string, newBody: string): Comment[] =>
  comments.map((c) => {
    if (c.id === id) return { ...c, body: newBody };
    if (c.replies && c.replies.length > 0) {
      return { ...c, replies: updateBodyInTree(c.replies, id, newBody) };
    }
    return c;
  });

const countComments = (comments: Comment[]): number =>
  comments.reduce((sum, c) => sum + 1 + countComments(c.replies || []), 0);

export const App: React.FC = () => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Tracks whether the initial load failed so we can hide the comment list
  const [initFailed, setInitFailed] = useState(false);
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem('cw_token'),
  );
  const [siteId, setSiteId] = useState<string | null>(null);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const siteSlug = window.__COMMENTS_SITE_ID__ || '';
  const pageId = window.__COMMENTS_PAGE_ID__;

  const currentUser = useMemo(
    () => (token ? parseToken(token) : null),
    [token],
  );

  // Close modal when user becomes authenticated
  useEffect(() => {
    if (token) {
      setAuthModalOpen(false);
    }
  }, [token]);

  // Resolve slug -> UUID, then load comments
  useEffect(() => {
    const init = async () => {
      try {
        const site = await api.resolveSite(siteSlug);
        setSiteId(site.id);

        const data = await api.getComments(site.id, pageId, token);
        setComments(data);
        setError(null);
      } catch (err: unknown) {
        // 404 means the site slug isn't registered yet — treat as empty, not an error
        if (err instanceof ApiError && err.status === 404) {
          return;
        }
        const message =
          err instanceof ApiError
            ? (messages.errors.byStatus[err.status] ?? messages.errors.default)
            : messages.errors.network;
        setError(message);
        setInitFailed(true);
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
        const comment = await api.postComment(body, siteId, pageId, token, replyingTo ?? undefined);

        if (replyingTo) {
          setComments((prev) => insertReply(prev, replyingTo, comment));
          setReplyingTo(null);
        } else {
          setComments((prev) => [...prev, comment]);
        }
      } catch (err: unknown) {
        if (err instanceof ApiError && err.status === 401) {
          logout();
          setError(messages.widget.sessionExpired);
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
          setError(messages.widget.sessionExpired);
        }
      }
    },
    [token, logout],
  );

  const handleDelete = useCallback(
    async (commentId: string) => {
      if (!token) return;

      try {
        await api.deleteComment(commentId, token);
        setComments((prev) => removeFromTree(prev, commentId));
      } catch (err: unknown) {
        if (err instanceof ApiError && err.status === 401) {
          logout();
          setError(messages.widget.sessionExpired);
        }
      }
    },
    [token, logout],
  );

  const handleEdit = useCallback(
    async (commentId: string, newBody: string) => {
      if (!token) return;

      try {
        await api.updateComment(commentId, newBody, token);
        setComments((prev) => updateBodyInTree(prev, commentId, newBody));
      } catch (err: unknown) {
        if (err instanceof ApiError && err.status === 401) {
          logout();
          setError(messages.widget.sessionExpired);
        }
      }
    },
    [token, logout],
  );

  const handleLogin = useCallback(
    async (email: string, password: string) => {
      const tokens = await api.login(email, password);
      localStorage.setItem('cw_token', tokens.accessToken);
      setToken(tokens.accessToken);
    },
    [],
  );

  const handleOAuthToken = useCallback((accessToken: string) => {
    localStorage.setItem('cw_token', accessToken);
    setToken(accessToken);
  }, []);

  const totalCount = countComments(comments);

  return (
    <div className="cw-font-sans cw-max-w-4xl cw-mx-auto cw-bg-white cw-rounded-lg cw-p-6">
      {/* Header */}
      <div className="cw-flex cw-justify-between cw-items-center cw-mb-3">
        <h2 className="cw-text-[20px] cw-font-semibold cw-text-gray-900" style={{ margin: 0 }}>
          {messages.widget.commentsTitle(totalCount)}
        </h2>
        {token ? (
          <button
            type="button"
            onClick={logout}
            className="cw-text-[14px] cw-text-[#00a8a8] cw-font-medium hover:cw-text-[#00a8a8] hover:cw-no-underline cw-bg-transparent cw-border-none cw-cursor-pointer"
          >
            {messages.widget.logout}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="cw-text-[14px] cw-text-[#00a8a8] cw-font-medium hover:cw-text-[#00a8a8] hover:cw-no-underline cw-bg-transparent cw-border-none cw-cursor-pointer"
          >
            {messages.widget.login}
          </button>
        )}
      </div>

      <div className="cw-border-b cw-border-gray-200 cw-mb-6" />

      {/* Comment form or sign-in prompt */}
      {token ? (
        <div className="cw-mb-8">
          <CommentForm onSubmit={handleAddComment} currentUserName={currentUser?.displayName} currentUserAvatar={currentUser?.avatarUrl} />
        </div>
      ) : (
        <div className="cw-mb-8">
          <p className="cw-text-sm cw-text-gray-500">
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="cw-text-[#00a8a8] cw-font-medium hover:cw-text-[#00a8a8] hover:cw-no-underline cw-bg-transparent cw-border-none cw-cursor-pointer cw-p-0"
            >
              {messages.widget.login}
            </button>
            {' '}{messages.widget.loginPrompt}
          </p>
        </div>
      )}

      {error && (
        <div className="cw-text-red-500 cw-text-sm cw-mb-4">{error}</div>
      )}

      {!initFailed && <CommentList
        comments={comments}
        loading={loading}
        onReply={token ? setReplyingTo : undefined}
        onCancelReply={() => setReplyingTo(null)}
        onSubmitReply={token ? handleAddComment : undefined}
        replyingTo={replyingTo}
        onVote={token ? handleVote : undefined}
        currentUserId={currentUser?.userId}
        currentUserRole={currentUser?.role}
        onDelete={token ? handleDelete : undefined}
        onEdit={token ? handleEdit : undefined}
      />}

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLogin={handleLogin}
        onOAuthToken={handleOAuthToken}
      />
    </div>
  );
};
