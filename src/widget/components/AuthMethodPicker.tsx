import React, { useState, useEffect, useCallback, useRef } from 'react';

import { getGitHubAuthUrl, getTelegramAuthUrl, getVKAuthUrl, getProviders } from '../api/client.js';
import { messages } from '../i18n/messages.js';

import type { AuthProviders } from '../api/client.js';

import type { AuthTokens } from '../types.js';

type AuthProvider = 'github' | 'telegram' | 'vkontakte' | 'email';

interface AuthMethodPickerProps {
  onSelectMethod: (method: AuthProvider) => void;
  onOAuthToken: (accessToken: string) => void;
}

export const AuthMethodPicker: React.FC<AuthMethodPickerProps> = ({ onSelectMethod, onOAuthToken }) => {
  const [oauthLoading, setOauthLoading] = useState(false);
  const [providers, setProviders] = useState<AuthProviders | null>(null);
  const popupRef = useRef<Window | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    getProviders()
      .then(setProviders)
      .catch(() => setProviders({ github: false, telegram: false, vk: false }));
  }, []);

  const handleMessage = useCallback(
    (event: MessageEvent) => {
      const data = event.data as Record<string, unknown> | undefined;
      if (!data || typeof data !== 'object') return;

      if (data.type === 'TALKSY_AUTH') {
        const payload = data.payload as AuthTokens;
        if (payload?.accessToken) {
          onOAuthToken(payload.accessToken);
        }
        setOauthLoading(false);
      } else if (data.type === 'TALKSY_AUTH_ERROR') {
        setOauthLoading(false);
      }
    },
    [onOAuthToken],
  );

  useEffect(() => {
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [handleMessage]);

  // Clean up poll timer on unmount
  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  const handleGitHubLogin = () => {
    const width = 500;
    const height = 700;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;

    const popup = window.open(
      getGitHubAuthUrl(),
      'talksy-github-auth',
      `width=${width},height=${height},left=${left},top=${top},popup=yes`,
    );

    if (!popup) return;

    popupRef.current = popup;
    setOauthLoading(true);

    // Poll for popup close
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(() => {
      if (popup.closed) {
        if (pollRef.current) clearInterval(pollRef.current);
        pollRef.current = null;
        setOauthLoading(false);
        popupRef.current = null;
      }
    }, 500);
  };

  const handleTelegramLogin = () => {
    const width = 500;
    const height = 700;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;

    const popup = window.open(
      getTelegramAuthUrl(),
      'talksy-telegram-auth',
      `width=${width},height=${height},left=${left},top=${top},popup=yes`,
    );

    if (!popup) return;

    popupRef.current = popup;
    setOauthLoading(true);

    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(() => {
      if (popup.closed) {
        if (pollRef.current) clearInterval(pollRef.current);
        pollRef.current = null;
        setOauthLoading(false);
        popupRef.current = null;
      }
    }, 500);
  };

  const handleVKLogin = () => {
    const width = 500;
    const height = 700;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;

    const popup = window.open(
      getVKAuthUrl(),
      'talksy-vk-auth',
      `width=${width},height=${height},left=${left},top=${top},popup=yes`,
    );

    if (!popup) return;

    popupRef.current = popup;
    setOauthLoading(true);

    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(() => {
      if (popup.closed) {
        if (pollRef.current) clearInterval(pollRef.current);
        pollRef.current = null;
        setOauthLoading(false);
        popupRef.current = null;
      }
    }, 500);
  };

  return (
    <div className="cw-space-y-3">
      <h3
        id="auth-modal-title"
        className="cw-text-lg cw-font-semibold cw-text-gray-900 cw-text-center cw-mb-4"
      >
        {messages.auth.loginTitle}
      </h3>

      {providers?.github && (
        <button
          type="button"
          onClick={handleGitHubLogin}
          disabled={oauthLoading}
          className="cw-w-full cw-flex cw-items-center cw-gap-3 cw-px-4 cw-py-2.5 cw-border cw-border-gray-300 cw-rounded-md cw-text-sm cw-font-medium cw-text-gray-700 hover:cw-bg-gray-50 cw-transition-colors cw-bg-white cw-cursor-pointer disabled:cw-opacity-50 disabled:cw-cursor-not-allowed"
        >
          <svg className="cw-w-5 cw-h-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
          </svg>
          {oauthLoading ? messages.auth.connecting : messages.auth.continueWithGitHub}
        </button>
      )}

      {providers?.telegram && (
        <button
          type="button"
          onClick={handleTelegramLogin}
          disabled={oauthLoading}
          className="cw-w-full cw-flex cw-items-center cw-gap-3 cw-px-4 cw-py-2.5 cw-border cw-border-gray-300 cw-rounded-md cw-text-sm cw-font-medium cw-text-gray-700 hover:cw-bg-gray-50 cw-transition-colors cw-bg-white cw-cursor-pointer disabled:cw-opacity-50 disabled:cw-cursor-not-allowed"
        >
          <svg className="cw-w-5 cw-h-5" viewBox="0 0 24 24" fill="#229ED9">
            <path d="M11.944 0A12 12 0 000 12a12 12 0 0012 12 12 12 0 0012-12A12 12 0 0012 0h-.056zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 01.171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
          </svg>
          {oauthLoading ? messages.auth.connecting : messages.auth.continueWithTelegram}
        </button>
      )}

      {providers?.vk && (
        <button
          type="button"
          onClick={handleVKLogin}
          disabled={oauthLoading}
          className="cw-w-full cw-flex cw-items-center cw-gap-3 cw-px-4 cw-py-2.5 cw-border cw-border-gray-300 cw-rounded-md cw-text-sm cw-font-medium cw-text-gray-700 hover:cw-bg-gray-50 cw-transition-colors cw-bg-white cw-cursor-pointer disabled:cw-opacity-50 disabled:cw-cursor-not-allowed"
        >
          <svg className="cw-w-5 cw-h-5" viewBox="0 0 24 24" fill="#0077FF">
            <path d="M23.456 3.56c.166-.546 0-.949-.788-.949h-2.604c-.663 0-.968.347-1.134.73 0 0-1.326 3.188-3.2 5.26-.607.599-.883.789-1.214.789-.166 0-.412-.19-.412-.736V3.56c0-.654-.187-.949-.733-.949H9.578c-.408 0-.655.3-.655.583 0 .612.928.753.928 2.476v3.74c0 .82-.15.968-.475.968-.883 0-3.029-3.2-4.303-6.867C4.84 2.9 4.607 2.611 3.94 2.611H1.334C.588 2.611.4 2.958.4 3.341c0 .672.883 4.003 4.11 8.41 2.152 3.01 5.182 4.638 7.94 4.638 1.655 0 1.86-.367 1.86-1.001v-2.308c0-.738.158-.885.685-.885.388 0 1.053.192 2.604 1.678C19.377 15.692 19.674 16.39 20.607 16.39h2.604c.745 0 1.119-.367.904-1.093-.236-.722-1.083-1.772-2.207-3.016-.61-.71-1.524-1.476-1.8-1.86-.388-.491-.277-.71 0-1.147 0 0 3.172-4.408 3.501-5.907z" />
          </svg>
          {oauthLoading ? messages.auth.connecting : messages.auth.continueWithVK}
        </button>
      )}

      {providers && (providers.github || providers.telegram || providers.vk) && (
        <div className="cw-relative cw-flex cw-items-center cw-my-1">
          <div className="cw-flex-grow cw-border-t cw-border-gray-200" />
          <span className="cw-px-3 cw-text-xs cw-text-gray-400">{messages.auth.or}</span>
          <div className="cw-flex-grow cw-border-t cw-border-gray-200" />
        </div>
      )}

      <button
        type="button"
        onClick={() => onSelectMethod('email')}
        className="cw-w-full cw-flex cw-items-center cw-gap-3 cw-px-4 cw-py-2.5 cw-border cw-border-gray-300 cw-rounded-md cw-text-sm cw-font-medium cw-text-gray-700 hover:cw-bg-gray-50 cw-transition-colors cw-bg-white cw-cursor-pointer"
      >
        <svg className="cw-w-5 cw-h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="M22 4L12 13 2 4" />
        </svg>
        {messages.auth.continueWithEmail}
      </button>

    </div>
  );
};
