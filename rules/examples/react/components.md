# Component Examples

## Basic component structure

```typescript
import React from 'react';

import type { Comment } from '../types';

interface CommentItemProps {
  comment: Comment;
}

export const CommentItem: React.FC<CommentItemProps> = ({ comment }) => {
  return (
    <div className="cw-border-l-2 cw-border-gray-200 cw-pl-4 cw-py-2">
      <span className="cw-font-medium">
        {comment.user?.displayName || 'Anonymous'}
      </span>
      <p className="cw-mt-1">{comment.body}</p>
    </div>
  );
};
```

## Form component with state

```typescript
import React, { useState } from 'react';

interface CommentFormProps {
  onSubmit: (body: string) => Promise<void>;
  placeholder?: string;
  maxLength?: number;
}

export const CommentForm: React.FC<CommentFormProps> = ({
  onSubmit,
  placeholder = 'Write a comment...',
  maxLength = 2000,
}) => {
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;

    setSubmitting(true);
    try {
      await onSubmit(body);
      setBody('');
    } catch (err: unknown) {
      console.error('Failed to post comment:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        className="cw-w-full cw-border cw-rounded cw-p-2"
      />
      <div className="cw-flex cw-justify-between cw-mt-1">
        <span className="cw-text-sm cw-text-gray-500">
          {body.length}/{maxLength}
        </span>
        <button
          type="submit"
          disabled={!body.trim() || submitting}
          className="cw-px-4 cw-py-2 cw-bg-blue-500 cw-text-white cw-rounded disabled:cw-opacity-50"
        >
          {submitting ? 'Posting...' : 'Post'}
        </button>
      </div>
    </form>
  );
};
```

## List component with three states

```typescript
import React from 'react';

import { CommentItem } from './CommentItem';

import type { Comment } from '../types';

interface CommentListProps {
  comments: Comment[];
  loading: boolean;
}

export const CommentList: React.FC<CommentListProps> = ({ comments, loading }) => {
  if (loading) {
    return <div className="cw-text-gray-500">Loading comments...</div>;
  }

  if (comments.length === 0) {
    return <div className="cw-text-gray-500">No comments yet. Be the first!</div>;
  }

  return (
    <div className="cw-space-y-4">
      {comments.map((comment) => (
        <CommentItem key={comment.id} comment={comment} />
      ))}
    </div>
  );
};
```

## Rules summary

| Rule | Example |
|------|---------|
| Props interface in same file | `interface CommentItemProps { ... }` |
| Named export, not default | `export const CommentItem` |
| `React.FC<Props>` typing | `React.FC<CommentFormProps>` |
| Defaults in destructuring | `placeholder = 'Write...'` |
| Typed event handlers | `(e: React.FormEvent) => ...` |
| Early returns for states | `if (loading) return <Spinner />` |
| Disable button during submit | `disabled={!body.trim() \|\| submitting}` |
| Fallback for missing data | `user?.displayName \|\| 'Anonymous'` |
| `key` on list items | `key={comment.id}` |
| CSS prefix | `cw-` на всех Tailwind классах |
