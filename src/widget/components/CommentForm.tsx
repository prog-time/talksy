import React, { useState } from 'react';

interface CommentFormProps {
  onSubmit: (body: string) => Promise<void>;
  placeholder?: string;
  maxLength?: number;
  replyingTo?: string | null;
  replyingToName?: string;
  onCancelReply?: () => void;
  compact?: boolean;
}

export const CommentForm: React.FC<CommentFormProps> = ({
  onSubmit,
  placeholder,
  maxLength = 2000,
  replyingTo,
  replyingToName,
  onCancelReply,
  compact,
}) => {
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim() || submitting) return;

    setSubmitting(true);
    setError(null);

    try {
      await onSubmit(body);
      setBody('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  };

  const resolvedPlaceholder = placeholder ?? (replyingTo ? 'Write a reply...' : 'Add a comment...');

  if (compact) {
    return (
      <form onSubmit={handleSubmit} className="cw-mt-3">
        {replyingTo && replyingToName && (
          <div className="cw-flex cw-items-center cw-gap-2 cw-mb-2 cw-text-sm cw-text-gray-500">
            <span>Replying to {replyingToName}</span>
            <button
              type="button"
              onClick={onCancelReply}
              className="cw-text-red-400 hover:cw-text-[#00a8a8] hover:cw-no-underline cw-text-xs cw-bg-transparent cw-border-none cw-cursor-pointer cw-transition-colors"
            >
              Cancel
            </button>
          </div>
        )}
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={resolvedPlaceholder}
          maxLength={maxLength}
          rows={2}
          className="cw-w-full cw-border cw-border-gray-300 cw-rounded-md cw-p-3 cw-text-[15px] cw-resize-y cw-font-[inherit] cw-bg-[#FAFBFC] focus:cw-outline-none focus:cw-border-[#00a8a8]"
        />
        <div className="cw-flex cw-justify-end cw-mt-2">
          <button
            type="submit"
            disabled={!body.trim() || submitting}
            className="cw-px-5 cw-py-2 cw-bg-[#00a8a8] cw-text-white cw-text-sm cw-rounded-md cw-font-semibold cw-border-none cw-cursor-pointer disabled:cw-opacity-50 disabled:cw-cursor-not-allowed hover:cw-bg-[#008f8f] cw-transition-colors"
          >
            {submitting ? 'Posting...' : 'Reply'}
          </button>
        </div>
        {error && (
          <p className="cw-text-red-500 cw-text-xs cw-mt-1">{error}</p>
        )}
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="cw-flex cw-gap-3">
      {/* Avatar */}
      <div className="cw-w-12 cw-h-12 cw-rounded-[5px] cw-bg-gray-300 cw-flex-shrink-0" />

      <div className="cw-flex-1">
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={resolvedPlaceholder}
          maxLength={maxLength}
          rows={3}
          className="cw-w-full cw-border font-light cw-border-gray-300 cw-rounded-md cw-p-3 cw-text-[15px] cw-resize-y cw-font-[inherit] cw-bg-[#FAFBFC] cw-mb-3 focus:cw-outline-none focus:cw-border-[#00a8a8]"
        />
        <div className="cw-flex cw-justify-end">
          <button
            type="submit"
            disabled={!body.trim() || submitting}
            className="cw-px-[24px] cw-py-[10px] cw-bg-[#00a8a8] cw-text-white cw-text-[14px] cw-rounded-[6px] cw-font-medium cw-border-none cw-cursor-pointer disabled:cw-opacity-50 disabled:cw-cursor-not-allowed hover:cw-bg-[#008f8f] cw-transition-colors"
          >
            {submitting ? 'Posting...' : 'Post Comment'}
          </button>
        </div>
        {error && (
          <p className="cw-text-red-500 cw-text-xs cw-mt-1">{error}</p>
        )}
      </div>
    </form>
  );
};
