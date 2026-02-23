import React, { useState } from 'react';

import { CommentForm } from './CommentForm.js';
import { CommentActions } from './CommentActions.js';

import type { Comment } from '../types.js';

interface CommentItemProps {
  comment: Comment;
  onReply?: (commentId: string) => void;
  onCancelReply?: () => void;
  onSubmitReply?: (body: string) => Promise<void>;
  replyingTo?: string | null;
  onVote?: (commentId: string, value: number) => void;
  currentUserId?: string;
  currentUserRole?: string;
  onDelete?: (commentId: string) => void;
  onEdit?: (commentId: string, newBody: string) => void;
  depth?: number;
}

const resolveAvatarUrl = (url: string | undefined): string | null => {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url; // legacy external
  return `${window.__COMMENTS_API_URL__}${url}`; // relative local path
};

const AVATAR_COLORS = [
  '#5B8DEF', '#E8695A', '#F5A623', '#7ED321', '#9B59B6',
  '#1ABC9C', '#E74C3C', '#3498DB', '#F39C12', '#2ECC71',
  '#E91E8C', '#00BCD4', '#FF5722', '#607D8B', '#795548',
];

// Deterministic color from name so it's stable across renders
const getAvatarColor = (name: string): string => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const formatRelativeTime = (dateStr: string): string => {
  const now = Date.now();
  const date = new Date(dateStr).getTime();
  const diffMs = now - date;
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin} minute${diffMin === 1 ? '' : 's'} ago`;

  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;

  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return `${diffMonths} month${diffMonths === 1 ? '' : 's'} ago`;

  const diffYears = Math.floor(diffMonths / 12);
  return `${diffYears} year${diffYears === 1 ? '' : 's'} ago`;
};

export const CommentItem: React.FC<CommentItemProps> = ({
  comment,
  onReply,
  onCancelReply,
  onSubmitReply,
  replyingTo,
  onVote,
  currentUserId,
  currentUserRole,
  onDelete,
  onEdit,
  depth = 0,
}) => {
  const [editing, setEditing] = useState(false);
  const [editBody, setEditBody] = useState(comment.body);

  const displayName = comment.user?.displayName || 'Anonymous';
  const isAdmin = comment.user?.role === 'ADMIN';
  const timeAgo = formatRelativeTime(comment.createdAt);
  const isBeingRepliedTo = replyingTo === comment.id;
  const score = comment.score ?? 0;
  const userVote = comment.userVote ?? null;

  const isOwner = Boolean(currentUserId && currentUserId === comment.userId);
  const canEdit = isOwner;
  const canDelete = isOwner || currentUserRole === 'ADMIN';

  const handleUpvote = () => {
    if (!onVote) return;
    onVote(comment.id, userVote === 1 ? 0 : 1);
  };

  const handleDownvote = () => {
    if (!onVote) return;
    onVote(comment.id, userVote === -1 ? 0 : -1);
  };

  const handleSaveEdit = () => {
    const trimmed = editBody.trim();
    if (!trimmed || trimmed === comment.body) {
      setEditing(false);
      setEditBody(comment.body);
      return;
    }
    onEdit?.(comment.id, trimmed);
    setEditing(false);
  };

  const handleCancelEdit = () => {
    setEditing(false);
    setEditBody(comment.body);
  };

  return (
    <div className={depth > 0 ? 'cw-ml-[60px] cw-mt-4' : ''}>
      <div className="cw-flex cw-gap-3 cw-mb-6">
        {/* Avatar */}
        {resolveAvatarUrl(comment.user?.avatarUrl)
          ? <img
              src={resolveAvatarUrl(comment.user?.avatarUrl)!}
              alt={comment.user?.displayName ?? ''}
              className="cw-w-10 cw-h-10 cw-rounded-[5px] cw-object-cover cw-flex-shrink-0"
              onError={(e) => {
                const el = e.currentTarget;
                const placeholder = document.createElement('div');
                placeholder.className = el.className.replace('cw-object-cover', 'cw-flex cw-items-center cw-justify-center cw-text-white cw-text-sm cw-font-semibold cw-select-none');
                placeholder.style.backgroundColor = getAvatarColor(displayName);
                placeholder.textContent = getInitials(displayName);
                el.replaceWith(placeholder);
              }}
            />
          : <div
              className="cw-w-10 cw-h-10 cw-rounded-[5px] cw-flex-shrink-0 cw-flex cw-items-center cw-justify-center cw-text-white cw-text-sm cw-font-semibold cw-select-none"
              style={{ backgroundColor: getAvatarColor(displayName) }}
            >
              {getInitials(displayName)}
            </div>
        }

        <div className="cw-flex-1">
          {/* Header */}
          <div className="cw-flex cw-items-center cw-gap-2 cw-mb-2">
            <span className="cw-font-semibold cw-text-base cw-text-gray-900">{displayName}</span>
            {isAdmin && (
              <span className="cw-bg-[#00a8a8] cw-text-white cw-px-2 cw-py-0.5 cw-rounded cw-text-[10px] cw-font-normal">
                ADMIN
              </span>
            )}
            <span className="cw-text-gray-400 cw-text-[13px] cw-font-normal">{timeAgo}</span>
          </div>

          {/* Body */}
          {editing ? (
            <div className="cw-mb-3">
              <textarea
                value={editBody}
                onChange={(e) => setEditBody(e.target.value)}
                className="cw-w-full cw-p-2 cw-border cw-border-gray-300 cw-rounded-md cw-text-sm cw-resize-y cw-min-h-[60px] cw-font-sans cw-bg-[#FAFBFC]"
                rows={3}
              />
              <div className="cw-flex cw-gap-2 cw-mt-2">
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  className="cw-px-3 cw-py-1 cw-text-sm cw-bg-[#00a8a8] cw-text-white cw-rounded cw-border-none cw-cursor-pointer hover:cw-bg-[#009090]"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="cw-px-3 cw-py-1 cw-text-sm cw-bg-transparent cw-text-gray-500 cw-rounded cw-border-none cw-cursor-pointer hover:cw-text-[#00a8a8] hover:cw-no-underline cw-transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <p className="cw-text-[#0F172A] cw-text-[15px] cw-leading-relaxed cw-mb-3">
              {comment.body}
            </p>
          )}

          {/* Actions */}
          <div className="cw-flex cw-items-center cw-gap-4">
            {/* Vote section */}
            <div className="cw-flex cw-items-center cw-gap-1">
              <button
                type="button"
                onClick={handleUpvote}
                disabled={!onVote}
                className={`cw-bg-transparent cw-border-none cw-cursor-pointer cw-text-sm cw-p-1 cw-transition-colors ${
                  userVote === 1 ? 'cw-text-[#00a8a8]' : 'cw-text-gray-400 hover:cw-text-[#00a8a8]'
                } disabled:cw-cursor-default disabled:cw-text-gray-300`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 11 11" fill="none">
                  <path d="M0.666626 5.33332L5.33329 0.666656M5.33329 0.666656L9.99996 5.33332M5.33329 0.666656V9.99999" stroke="currentColor" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              <span className="cw-font-semibold cw-text-sm cw-text-gray-700 cw-min-w-[20px] cw-text-center">
                {score}
              </span>
              <button
                type="button"
                onClick={handleDownvote}
                disabled={!onVote}
                className={`cw-bg-transparent cw-border-none cw-cursor-pointer cw-text-sm cw-p-1 cw-transition-colors ${
                  userVote === -1 ? 'cw-text-[#00a8a8]' : 'cw-text-gray-400 hover:cw-text-[#00a8a8]'
                } disabled:cw-cursor-default disabled:cw-text-gray-300`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 11 11" fill="none" style={{ transform: 'rotate(180deg)' }}>
                  <path d="M0.666626 5.33332L5.33329 0.666656M5.33329 0.666656L9.99996 5.33332M5.33329 0.666656V9.99999" stroke="currentColor" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>

            {/* Reply button */}
            {onReply && !isBeingRepliedTo && (
              <button
                type="button"
                onClick={() => onReply(comment.id)}
                className="cw-bg-transparent cw-border-none cw-cursor-pointer cw-text-sm cw-font-medium cw-text-gray-400 hover:cw-text-[#00a8a8] hover:cw-no-underline cw-transition-colors"
              >
                Reply
              </button>
            )}

            {/* Comment actions dropdown */}
            {(canEdit || canDelete) && (
              <CommentActions
                canEdit={canEdit}
                canDelete={canDelete}
                onEdit={() => {
                  setEditBody(comment.body);
                  setEditing(true);
                }}
                onDelete={() => onDelete?.(comment.id)}
              />
            )}
          </div>
        </div>
      </div>

      {/* Inline reply form */}
      {isBeingRepliedTo && onSubmitReply && (
        <div className="cw-ml-[60px]">
          <CommentForm
            onSubmit={onSubmitReply}
            replyingTo={replyingTo}
            replyingToName={displayName}
            onCancelReply={onCancelReply}
            compact
          />
        </div>
      )}

      {/* Nested replies */}
      {comment.replies && comment.replies.length > 0 && (
        <div>
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              onReply={onReply}
              onCancelReply={onCancelReply}
              onSubmitReply={onSubmitReply}
              replyingTo={replyingTo}
              onVote={onVote}
              currentUserId={currentUserId}
              currentUserRole={currentUserRole}
              onDelete={onDelete}
              onEdit={onEdit}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};
