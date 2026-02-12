import React from 'react';

import { CommentForm } from './CommentForm.js';

import type { Comment } from '../types.js';

interface CommentItemProps {
  comment: Comment;
  onReply?: (commentId: string) => void;
  onCancelReply?: () => void;
  onSubmitReply?: (body: string) => Promise<void>;
  replyingTo?: string | null;
  onVote?: (commentId: string, value: number) => void;
  depth?: number;
}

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
  depth = 0,
}) => {
  const displayName = comment.user?.displayName || 'Anonymous';
  const isAdmin = comment.user?.role === 'ADMIN';
  const timeAgo = formatRelativeTime(comment.createdAt);
  const isBeingRepliedTo = replyingTo === comment.id;
  const score = comment.score ?? 0;
  const userVote = comment.userVote ?? null;

  const handleUpvote = () => {
    if (!onVote) return;
    // Toggle: if already upvoted, remove vote; otherwise upvote
    onVote(comment.id, userVote === 1 ? 0 : 1);
  };

  const handleDownvote = () => {
    if (!onVote) return;
    // Toggle: if already downvoted, remove vote; otherwise downvote
    onVote(comment.id, userVote === -1 ? 0 : -1);
  };

  return (
    <div className={depth > 0 ? 'cw-ml-[60px] cw-mt-4' : ''}>
      <div className="cw-flex cw-gap-3 cw-mb-6">
        {/* Avatar */}
        <div className="cw-w-10 cw-h-10 cw-rounded-full cw-bg-gray-300 cw-flex-shrink-0" />

        <div className="cw-flex-1">
          {/* Header */}
          <div className="cw-flex cw-items-center cw-gap-2 cw-mb-2">
            <span className="cw-font-semibold cw-text-base cw-text-gray-900">{displayName}</span>
            {isAdmin && (
              <span className="cw-bg-[#00a8a8] cw-text-white cw-px-2 cw-py-0.5 cw-rounded cw-text-xs cw-font-semibold">
                ADMIN
              </span>
            )}
            <span className="cw-text-gray-400 cw-text-sm">{timeAgo}</span>
          </div>

          {/* Body */}
          <p className="cw-text-gray-700 cw-text-[15px] cw-leading-relaxed cw-mb-3">
            {comment.body}
          </p>

          {/* Actions */}
          <div className="cw-flex cw-items-center cw-gap-4">
            {/* Vote section */}
            <div className="cw-flex cw-items-center cw-gap-2">
              <button
                type="button"
                onClick={handleUpvote}
                disabled={!onVote}
                className={`cw-bg-transparent cw-border-none cw-cursor-pointer cw-text-sm cw-p-1 cw-transition-colors ${
                  userVote === 1 ? 'cw-text-[#00a8a8]' : 'cw-text-gray-400 hover:cw-text-[#00a8a8]'
                } disabled:cw-cursor-default disabled:cw-text-gray-300`}
              >
                &#9650;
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
                &#9660;
              </button>
            </div>

            {/* Reply button */}
            {onReply && !isBeingRepliedTo && (
              <button
                type="button"
                onClick={() => onReply(comment.id)}
                className="cw-bg-transparent cw-border-none cw-cursor-pointer cw-text-sm cw-font-medium cw-text-gray-400 hover:cw-text-[#00a8a8] cw-transition-colors"
              >
                Reply
              </button>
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
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};
