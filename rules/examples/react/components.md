# Component Examples

## Basic component structure

Every component follows this pattern:

```typescript
import React, { useState } from 'react';

import type { Comment } from '../types';

// 1. Props interface — named {ComponentName}Props
interface CommentItemProps {
  comment: Comment;
}

// 2. Named export — React.FC with typed props
export const CommentItem: React.FC<CommentItemProps> = ({ comment }) => {
  // 3. Hooks at the top
  // 4. Handlers
  // 5. Early returns for edge cases
  // 6. Main JSX return

  return (
    <div className="cw-border-l-2 cw-border-gray-200 cw-pl-4 cw-py-2">
      <span>{comment.user?.display_name || 'Anonymous'}</span>
      <p>{comment.content}</p>
    </div>
  );
};
```

## Component with local state and form handling

```typescript
import React, { useState } from 'react';

interface CommentFormProps {
  onSubmit: (content: string) => Promise<void>;
  placeholder?: string;
}

export const CommentForm: React.FC<CommentFormProps> = ({
  onSubmit,
  placeholder = 'Write a comment...',   // default value in destructuring
}) => {
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setSubmitting(true);
    try {
      await onSubmit(content);
      setContent('');
    } catch (error) {
      console.error('Failed to post comment:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={placeholder}
        maxLength={1000}
      />
      <button type="submit" disabled={!content.trim() || submitting}>
        {submitting ? 'Posting...' : 'Post comment'}
      </button>
    </form>
  );
};
```

## Component with conditional auth rendering

```typescript
import React from 'react';

import { useAuth } from '../hooks/useAuth';

export const AuthButton: React.FC = () => {
  const { user, loading } = useAuth();

  // Early return for loading state
  if (loading) {
    return <div>Loading...</div>;
  }

  // Conditional rendering based on auth
  if (user) {
    return (
      <div>
        <span>{user.email}</span>
        <button onClick={handleLogout}>Logout</button>
      </div>
    );
  }

  return <button onClick={() => setShowForm(true)}>Sign in to comment</button>;
};
```

## List component with three states

```typescript
import React from 'react';

import type { Comment } from '../types';

interface CommentListProps {
  comments: Comment[];
  loading: boolean;
}

export const CommentList: React.FC<CommentListProps> = ({ comments, loading }) => {
  // State 1: loading
  if (loading) {
    return <div>Loading comments...</div>;
  }

  // State 2: empty
  if (comments.length === 0) {
    return <div>No comments yet. Be the first!</div>;
  }

  // State 3: populated
  return (
    <div>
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
| Early returns for edge cases | `if (loading) return <Spinner />` |
| Disable button during submit | `disabled={!content.trim() \|\| submitting}` |
| Fallback for missing data | `user?.display_name \|\| 'Anonymous'` |
| `key` on list items | `key={comment.id}` |
