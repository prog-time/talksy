import React, { useState } from 'react';

import { ApiError } from '../api/client.js';
import { messages } from '../i18n/messages.js';

interface EmailLoginFormProps {
  onLogin: (email: string, password: string) => Promise<void>;
  onSuccess: () => void;
}

export const EmailLoginForm: React.FC<EmailLoginFormProps> = ({ onLogin, onSuccess }) => {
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
      onSuccess();
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(messages.errors.byStatus[err.status] ?? messages.errors.default);
      } else {
        setError(messages.errors.default);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="cw-space-y-3">
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder={messages.auth.emailPlaceholder}
        className="cw-w-full cw-border cw-border-gray-300 cw-rounded-md cw-px-4 cw-py-2 cw-text-sm focus:cw-outline-none focus:cw-border-[#00a8a8]"
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder={messages.auth.passwordPlaceholder}
        className="cw-w-full cw-border cw-border-gray-300 cw-rounded-md cw-px-4 cw-py-2 cw-text-sm focus:cw-outline-none focus:cw-border-[#00a8a8]"
      />
      <button
        type="submit"
        disabled={!email || !password || submitting}
        className="cw-w-full cw-px-6 cw-py-2.5 cw-bg-[#00a8a8] cw-text-white cw-text-sm cw-rounded-md cw-font-semibold disabled:cw-opacity-50 disabled:cw-cursor-not-allowed hover:cw-bg-[#008f8f] cw-transition-colors"
      >
        {submitting ? messages.auth.loggingIn : messages.auth.loginButton}
      </button>
      {error && <p className="cw-text-red-500 cw-text-xs">{error}</p>}
    </form>
  );
};
