import React from 'react';

import { CommentItem } from './CommentItem.js';
import { messages } from '../i18n/messages.js';

import type { Comment } from '../types.js';

interface CommentListProps {
  comments: Comment[];
  loading: boolean;
  onReply?: (commentId: string) => void;
  onCancelReply?: () => void;
  onSubmitReply?: (body: string) => Promise<void>;
  replyingTo?: string | null;
  onVote?: (commentId: string, value: number) => void;
  currentUserId?: string;
  currentUserRole?: string;
  onDelete?: (commentId: string) => void;
  onEdit?: (commentId: string, newBody: string) => void;
}

export const CommentList: React.FC<CommentListProps> = ({
  comments,
  loading,
  onReply,
  onCancelReply,
  onSubmitReply,
  replyingTo,
  onVote,
  currentUserId,
  currentUserRole,
  onDelete,
  onEdit,
}) => {
  if (loading) {
    return <div className="cw-text-gray-500 cw-py-4">{messages.widget.loadingComments}</div>;
  }

  if (comments.length === 0) {
    return (
      <div className="cw-text-gray-500 cw-py-4">
        {messages.widget.noComments}
      </div>
    );
  }

  return (
    <div>
      {comments.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          onReply={onReply}
          onCancelReply={onCancelReply}
          onSubmitReply={onSubmitReply}
          replyingTo={replyingTo}
          onVote={onVote}
          currentUserId={currentUserId}
          currentUserRole={currentUserRole}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </div>
  );
};
