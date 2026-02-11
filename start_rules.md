# Инструкции для Claude AI: Создание Виджета Комментариев

## Обзор проекта

Ты создаёшь современный, компактный виджет комментариев с открытым исходным кодом, который можно легко интегрировать на любой сайт через npm или CDN. Виджет работает напрямую с облачной базой данных без необходимости в собственном сервере.

---

## Архитектура системы

### Общая структура
```
[Сайт владельца]
   ↓
[JS Виджет (React + встроенный API)]
   ├─ api.getComments() → загрузка комментариев
   ├─ api.postComment() → отправка комментария
   ├─ api.login() → авторизация через magic link
   └─ api.subscribeComments() → realtime обновления
   ↓
[Облачная БД (Supabase/PostgreSQL)]
   ├─ Таблицы: Comments, Users, Sites
   └─ Realtime → push новых комментариев всем клиентам
```

### Структура проекта
```
comments-widget/
├─ package.json
├─ tsconfig.json
├─ vite.config.ts
├─ .env                    # URL БД, ключи для Realtime и Auth
├─ .env.example            # Пример конфигурации
├─ public/                 # статические файлы
├─ src/
│   ├─ index.ts            # точка входа виджета
│   ├─ App.tsx             # главный компонент виджета
│   ├─ components/         # UI-компоненты
│   │   ├─ CommentForm.tsx
│   │   ├─ CommentList.tsx
│   │   ├─ CommentItem.tsx
│   │   └─ AuthButton.tsx
│   ├─ hooks/              # кастомные хуки
│   │   ├─ useComments.ts
│   │   └─ useAuth.ts
│   ├─ services/           # мини-API
│   │   ├─ api.ts          # функции get/post комментариев, login, logout
│   │   ├─ db.ts           # инициализация Supabase клиента
│   │   └─ realtime.ts     # подключение к Realtime БД
│   ├─ styles/             # CSS/Tailwind
│   │   └─ index.css
│   ├─ types/              # TypeScript типы
│   │   └─ index.ts
│   └─ utils/              # утилиты
│       ├─ formatDate.ts
│       └─ validators.ts
├─ migrations/             # SQL миграции для БД
│   └─ 001_initial_schema.sql
└─ README.md
```

---

## Технологический стек

### Frontend
- **React 18+** + **TypeScript** — типобезопасный компонентный фронтенд
- **Vite** — быстрая сборка и разработка
- **TailwindCSS** — утилитарный CSS для минимального размера бандла
- **React Hooks** — управление состоянием и побочными эффектами

### Backend/Database
- **Supabase** — облачная PostgreSQL с Realtime и Auth
- **PostgreSQL** — надёжное хранение данных
- **Row-Level Security (RLS)** — безопасность на уровне строк БД

### Авторизация
- **Supabase Auth** — встроенная аутентификация
- **Magic Links** — вход через email без пароля
- **OAuth** — опциональная интеграция с соцсетями

---

## Детальные инструкции по реализации

### 1. Инициализация проекта

**package.json:**
```json
{
  "name": "comments-widget",
  "version": "1.0.0",
  "description": "Lightweight, open-source comments widget with real-time updates",
  "main": "dist/index.js",
  "module": "dist/index.mjs",
  "types": "dist/index.d.ts",
  "files": ["dist"],
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint src --ext ts,tsx"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@supabase/supabase-js": "^2.38.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.2.0",
    "typescript": "^5.3.0",
    "vite": "^5.0.0",
    "tailwindcss": "^3.4.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0"
  },
  "keywords": ["comments", "widget", "react", "realtime", "supabase"],
  "license": "MIT"
}
```

### 2. Конфигурация окружения

**Создай .env.example:**
```env
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here

# Widget Settings
VITE_DEFAULT_SITE_ID=default
VITE_DEFAULT_THEME=light
VITE_MAX_COMMENT_LENGTH=1000
```

**Важно:** В README укажи, что пользователь должен создать свой .env файл на основе .env.example.

### 3. TypeScript типы

**src/types/index.ts:**
```typescript
export interface Comment {
  id: string;
  site_id: string;
  parent_id?: string | null;
  user_id: string;
  content: string;
  created_at: string;
  updated_at?: string;
  status: 'pending' | 'approved' | 'rejected';
  user?: User;
  replies?: Comment[];
}

export interface User {
  id: string;
  email: string;
  display_name?: string;
  avatar_url?: string;
  created_at: string;
}

export interface Site {
  id: string;
  name: string;
  domain: string;
  settings: SiteSettings;
  created_at: string;
}

export interface SiteSettings {
  theme: 'light' | 'dark';
  allow_anonymous: boolean;
  moderation_mode: 'auto' | 'manual';
  max_comment_length: number;
}

export interface WidgetConfig {
  siteId: string;
  theme?: 'light' | 'dark';
  primaryColor?: string;
  allowReplies?: boolean;
  maxDepth?: number;
}
```

### 4. Инициализация Supabase

**src/services/db.ts:**
```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});
```

### 5. Мини-API сервис

**src/services/api.ts:**
```typescript
import { supabase } from './db';
import type { Comment } from '../types';

export const api = {
  // Получить все комментарии для сайта
  getComments: async (siteId: string): Promise<Comment[]> => {
    const { data, error } = await supabase
      .from('comments')
      .select(`
        *,
        user:users(id, email, display_name, avatar_url)
      `)
      .eq('site_id', siteId)
      .eq('status', 'approved')
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  // Добавить новый комментарий
  postComment: async (
    siteId: string,
    content: string,
    userId: string,
    parentId?: string
  ): Promise<Comment> => {
    const { data, error } = await supabase
      .from('comments')
      .insert({
        site_id: siteId,
        content: content.trim(),
        user_id: userId,
        parent_id: parentId || null,
        status: 'approved', // или 'pending' если нужна модерация
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Авторизация через Magic Link
  login: async (email: string): Promise<void> => {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: window.location.href,
      },
    });

    if (error) throw error;
  },

  // Выход
  logout: async (): Promise<void> => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  // Получить текущего пользователя
  getCurrentUser: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  },

  // Подписка на новые комментарии в реальном времени
  subscribeComments: (
    siteId: string,
    callback: (comment: Comment) => void
  ) => {
    const channel = supabase
      .channel('comments')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'comments',
          filter: `site_id=eq.${siteId}`,
        },
        async (payload) => {
          // Получаем полные данные комментария с информацией о пользователе
          const { data } = await supabase
            .from('comments')
            .select(`
              *,
              user:users(id, email, display_name, avatar_url)
            `)
            .eq('id', payload.new.id)
            .single();

          if (data) {
            callback(data);
          }
        }
      )
      .subscribe();

    return channel;
  },
};
```

### 6. React Hooks

**src/hooks/useAuth.ts:**
```typescript
import { useState, useEffect } from 'react';
import { supabase } from '../services/db';
import type { User } from '@supabase/supabase-js';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Проверяем текущую сессию
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Подписываемся на изменения авторизации
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  return { user, loading };
};
```

**src/hooks/useComments.ts:**
```typescript
import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import type { Comment } from '../types';

export const useComments = (siteId: string) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Загрузка комментариев
  const loadComments = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getComments(siteId);
      setComments(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load comments');
    } finally {
      setLoading(false);
    }
  }, [siteId]);

  // Добавление нового комментария
  const addComment = useCallback(
    async (content: string, userId: string, parentId?: string) => {
      try {
        const newComment = await api.postComment(siteId, content, userId, parentId);
        // Комментарий будет добавлен через realtime подписку
        return newComment;
      } catch (err) {
        throw new Error(err instanceof Error ? err.message : 'Failed to post comment');
      }
    },
    [siteId]
  );

  // Подписка на realtime обновления
  useEffect(() => {
    loadComments();

    const channel = api.subscribeComments(siteId, (newComment) => {
      setComments((prev) => [...prev, newComment]);
    });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [siteId, loadComments]);

  return { comments, loading, error, addComment, reload: loadComments };
};
```

### 7. React компоненты

**src/components/AuthButton.tsx:**
```typescript
import React, { useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../hooks/useAuth';

export const AuthButton: React.FC = () => {
  const { user, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setMessage('');

    try {
      await api.login(email);
      setMessage('Check your email for the login link!');
      setEmail('');
    } catch (error) {
      setMessage('Failed to send login link. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (loading) {
    return <div className="text-sm text-gray-500">Loading...</div>;
  }

  if (user) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-700">{user.email}</span>
        <button
          onClick={handleLogout}
          className="text-sm text-blue-600 hover:text-blue-700"
        >
          Logout
        </button>
      </div>
    );
  }

  return (
    <div>
      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Sign in to comment
        </button>
      ) : (
        <form onSubmit={handleLogin} className="space-y-2">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={sending}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {sending ? 'Sending...' : 'Send login link'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 text-gray-600 hover:text-gray-700"
            >
              Cancel
            </button>
          </div>
          {message && (
            <p className={`text-sm ${message.includes('Check') ? 'text-green-600' : 'text-red-600'}`}>
              {message}
            </p>
          )}
        </form>
      )}
    </div>
  );
};
```

**src/components/CommentForm.tsx:**
```typescript
import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

interface CommentFormProps {
  onSubmit: (content: string) => Promise<void>;
  parentId?: string;
  placeholder?: string;
}

export const CommentForm: React.FC<CommentFormProps> = ({
  onSubmit,
  parentId,
  placeholder = 'Write a comment...',
}) => {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !user) return;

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

  if (!user) {
    return null;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={placeholder}
        rows={3}
        maxLength={1000}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
      />
      <div className="flex justify-between items-center">
        <span className="text-sm text-gray-500">
          {content.length}/1000
        </span>
        <button
          type="submit"
          disabled={!content.trim() || submitting}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {submitting ? 'Posting...' : 'Post comment'}
        </button>
      </div>
    </form>
  );
};
```

**src/components/CommentItem.tsx:**
```typescript
import React from 'react';
import type { Comment } from '../types';
import { formatDate } from '../utils/formatDate';

interface CommentItemProps {
  comment: Comment;
}

export const CommentItem: React.FC<CommentItemProps> = ({ comment }) => {
  return (
    <div className="border-l-2 border-gray-200 pl-4 py-2">
      <div className="flex items-center gap-2 mb-1">
        <span className="font-medium text-sm text-gray-900">
          {comment.user?.display_name || comment.user?.email || 'Anonymous'}
        </span>
        <span className="text-xs text-gray-500">
          {formatDate(comment.created_at)}
        </span>
      </div>
      <p className="text-gray-700 whitespace-pre-wrap">{comment.content}</p>
    </div>
  );
};
```

**src/components/CommentList.tsx:**
```typescript
import React from 'react';
import type { Comment } from '../types';
import { CommentItem } from './CommentItem';

interface CommentListProps {
  comments: Comment[];
  loading: boolean;
}

export const CommentList: React.FC<CommentListProps> = ({ comments, loading }) => {
  if (loading) {
    return <div className="text-center py-8 text-gray-500">Loading comments...</div>;
  }

  if (comments.length === 0) {
    return <div className="text-center py-8 text-gray-500">No comments yet. Be the first!</div>;
  }

  return (
    <div className="space-y-4">
      {comments.map((comment) => (
        <CommentItem key={comment.id} comment={comment} />
      ))}
    </div>
  );
};
```

### 8. Главный компонент приложения

**src/App.tsx:**
```typescript
import React from 'react';
import { CommentForm } from './components/CommentForm';
import { CommentList } from './components/CommentList';
import { AuthButton } from './components/AuthButton';
import { useComments } from './hooks/useComments';
import { useAuth } from './hooks/useAuth';
import type { WidgetConfig } from './types';

interface AppProps {
  config: WidgetConfig;
}

export const App: React.FC<AppProps> = ({ config }) => {
  const { user } = useAuth();
  const { comments, loading, addComment } = useComments(config.siteId);

  const handleSubmit = async (content: string) => {
    if (!user) return;
    await addComment(content, user.id);
  };

  return (
    <div className="max-w-2xl mx-auto p-4 bg-white rounded-lg shadow">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Comments</h2>
        <AuthButton />
      </div>

      {user && (
        <div className="mb-6">
          <CommentForm onSubmit={handleSubmit} />
        </div>
      )}

      <CommentList comments={comments} loading={loading} />
    </div>
  );
};
```

### 9. Точка входа виджета

**src/index.ts:**
```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import type { WidgetConfig } from './types';
import './styles/index.css';

class CommentsWidget {
  private root: ReactDOM.Root | null = null;

  init(containerId: string, config: WidgetConfig) {
    const container = document.getElementById(containerId);
    
    if (!container) {
      throw new Error(`Container with id "${containerId}" not found`);
    }

    this.root = ReactDOM.createRoot(container);
    this.root.render(React.createElement(App, { config }));
  }

  destroy() {
    if (this.root) {
      this.root.unmount();
      this.root = null;
    }
  }
}

// Глобальная инициализация
if (typeof window !== 'undefined') {
  (window as any).CommentsWidget = CommentsWidget;
}

export default CommentsWidget;
```

### 10. Утилиты

**src/utils/formatDate.ts:**
```typescript
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString();
};
```

**src/utils/validators.ts:**
```typescript
export const validateComment = (content: string, maxLength = 1000): string | null => {
  if (!content.trim()) {
    return 'Comment cannot be empty';
  }
  
  if (content.length > maxLength) {
    return `Comment cannot exceed ${maxLength} characters`;
  }

  // Простая проверка на спам
  const spamPatterns = [/viagra/i, /casino/i, /lottery/i];
  if (spamPatterns.some(pattern => pattern.test(content))) {
    return 'Comment appears to be spam';
  }

  return null;
};
```

### 11. SQL миграции

**migrations/001_initial_schema.sql:**
```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Sites table
CREATE TABLE IF NOT EXISTS sites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  domain TEXT NOT NULL UNIQUE,
  settings JSONB DEFAULT '{"theme": "light", "allow_anonymous": false, "moderation_mode": "auto", "max_comment_length": 1000}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Users table (расширение auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comments table
CREATE TABLE IF NOT EXISTS comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  site_id UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL CHECK (length(content) > 0 AND length(content) <= 1000),
  status TEXT NOT NULL DEFAULT 'approved' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_comments_site_id ON comments(site_id);
CREATE INDEX idx_comments_parent_id ON comments(parent_id);
CREATE INDEX idx_comments_user_id ON comments(user_id);
CREATE INDEX idx_comments_created_at ON comments(created_at DESC);

-- Row Level Security (RLS)
ALTER TABLE sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- RLS Policies для sites
CREATE POLICY "Sites are viewable by everyone"
  ON sites FOR SELECT
  USING (true);

-- RLS Policies для users
CREATE POLICY "Users can view their own data"
  ON public.users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own data"
  ON public.users FOR UPDATE
  USING (auth.uid() = id);

-- RLS Policies для comments
CREATE POLICY "Comments are viewable by everyone"
  ON comments FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert comments"
  ON comments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own comments"
  ON comments FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own comments"
  ON comments FOR DELETE
  USING (auth.uid() = user_id);

-- Function to auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger для updated_at
CREATE TRIGGER update_comments_updated_at
  BEFORE UPDATE ON comments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to auto-create user record
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, display_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger для автоматического создания пользователя
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
```

### 12. Vite конфигурация

**vite.config.ts:**
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'CommentsWidget',
      fileName: (format) => `comments-widget.${format}.js`,
      formats: ['es', 'umd'],
    },
    rollupOptions: {
      external: ['react', 'react-dom'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
        },
      },
    },
  },
});
```

### 13. TailwindCSS конфигурация

**tailwind.config.js:**
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
  // Prefix для избежания конфликтов со стилями сайта
  prefix: 'cw-',
}
```

**src/styles/index.css:**
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* Дополнительные стили виджета */
.comments-widget {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
```

---

## README.md

**README.md должен содержать:**

1. **Описание проекта**
    - Что делает виджет
    - Основные возможности
    - Скриншоты (если есть)

2. **Установка**
   ```bash
   npm install comments-widget
   # или
   yarn add comments-widget
   ```

3. **Настройка Supabase**
    - Создание проекта в Supabase
    - Запуск SQL миграций из папки `migrations/`
    - Получение SUPABASE_URL и SUPABASE_ANON_KEY
    - Настройка .env файла

4. **Использование**
   ```html
   <div id="comments-widget"></div>
   
   <script type="module">
     import CommentsWidget from 'comments-widget';
     
     const widget = new CommentsWidget();
     widget.init('comments-widget', {
       siteId: 'your-site-id',
       theme: 'light',
     });
   </script>
   ```

5. **API документация**
    - Описание WidgetConfig
    - Доступные методы
    - События

6. **Разработка**
   ```bash
   npm run dev      # Запуск в режиме разработки
   npm run build    # Сборка для продакшена
   npm run preview  # Предпросмотр собранной версии
   ```

7. **Безопасность**
    - Использование RLS в Supabase
    - Рекомендации по настройке
    - Что НЕ нужно делать

8. **Лицензия**
    - MIT License

---

## Ключевые принципы при разработке

### Безопасность
1. **Никогда не храни секретные ключи в коде** — только ANON KEY во фронтенде
2. **Используй Row-Level Security (RLS)** для всех таблиц
3. **Валидируй все данные** на клиенте и в БД через CHECK constraints
4. **Защита от XSS** — экранируй пользовательский контент

### Производительность
1. **Ленивая загрузка** — подгружай комментарии порциями при скролле (опционально)
2. **Оптимизация бандла** — используй tree-shaking и code splitting
3. **Кэширование** — используй React Query или SWR для кэша (опционально)
4. **Debounce/Throttle** — для realtime обновлений

### UX/UI
1. **Индикаторы загрузки** — показывай состояние загрузки и отправки
2. **Обработка ошибок** — показывай понятные сообщения об ошибках
3. **Оптимистичные обновления** — добавляй комментарий в UI сразу, не дожидаясь ответа
4. **Адаптивность** — виджет должен хорошо выглядеть на мобильных

### Кастомизация
1. **CSS переменные** — позволь пользователям менять цвета
2. **Темы** — light/dark mode из коробки
3. **Локализация** — поддержка разных языков (опционально)
4. **Hooks** — предоставь хуки для кастомных расширений

---

## Чеклист перед публикацией

- [ ] Все зависимости в package.json актуальны
- [ ] TypeScript типы корректны и экспортируются
- [ ] README.md полный и понятный
- [ ] .env.example создан с примерами
- [ ] SQL миграции протестированы
- [ ] Виджет собирается без ошибок (`npm run build`)
- [ ] Размер бандла оптимизирован (<100KB gzipped)
- [ ] RLS политики настроены корректно
- [ ] Realtime работает стабильно
- [ ] Протестирована интеграция на реальном сайте
- [ ] Добавлена лицензия (MIT recommended)
- [ ] Создан .gitignore (исключить .env, node_modules, dist)
- [ ] Добавлены GitHub Actions для CI/CD (опционально)

---

## Дополнительные улучшения (опционально)

1. **Модерация комментариев**
    - Админ-панель для модерации
    - Автоматический спам-фильтр
    - Система репортов

2. **Функционал ответов**
    - Древовидная структура комментариев
    - Упоминания пользователей (@mentions)
    - Уведомления об ответах

3. **Расширенная авторизация**
    - OAuth через GitHub
    - Анонимные комментарии с капчей
    - Двухфакторная аутентификация

4. **Аналитика**
    - Счётчик комментариев
    - Статистика активности
    - Экспорт данных

5. **Интеграции**
    - Webhook'и для событий
    - REST API для внешних приложений
    - Плагины для популярных CMS (WordPress, Webflow)

---

## Заключение

Следуй этим инструкциям последовательно, тестируй каждый компонент отдельно, и ты создашь надёжный, производительный виджет комментариев. Помни о безопасности, UX и документации — это ключ к успешному open-source проекту.

**Удачи в разработке! 🚀**