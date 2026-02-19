import React, { useState, useEffect, useRef, useCallback } from 'react';

import { AuthMethodPicker } from './AuthMethodPicker.js';
import { EmailLoginForm } from './EmailLoginForm.js';
import { messages } from '../i18n/messages.js';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onLogin: (email: string, password: string) => Promise<void>;
  onOAuthToken: (accessToken: string) => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export const AuthModal: React.FC<AuthModalProps> = ({ open, onClose, onLogin, onOAuthToken }) => {
  const [activeMethod, setActiveMethod] = useState<'picker' | 'email'>('picker');
  const overlayRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Reset to picker when modal closes
  useEffect(() => {
    if (!open) {
      setActiveMethod('picker');
    }
  }, [open]);

  // Save and restore focus
  useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement as HTMLElement;
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus();
      previousFocusRef.current = null;
    }
  }, [open]);

  // Body scroll lock
  useEffect(() => {
    if (!open) return;

    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }, [open]);

  // Escape key
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  // Focus trap
  useEffect(() => {
    if (!open) return;

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      const overlay = overlayRef.current;
      if (!overlay) return;

      const focusable = Array.from(
        overlay.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleTab);
    return () => document.removeEventListener('keydown', handleTab);
  }, [open]);

  // Auto-focus first focusable element when modal opens or method changes
  useEffect(() => {
    if (!open) return;

    // Delay to let DOM render
    const timer = setTimeout(() => {
      const overlay = overlayRef.current;
      if (!overlay) return;

      const first = overlay.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      first?.focus();
    }, 0);

    return () => clearTimeout(timer);
  }, [open, activeMethod]);

  const handleSelectMethod = useCallback((method: string) => {
    if (method === 'email') {
      setActiveMethod('email');
    }
  }, []);

  if (!open) return null;

  return (
    <div
      ref={overlayRef}
      className="cw-fixed cw-inset-0 cw-z-50 cw-flex cw-items-center cw-justify-center cw-bg-black/50 cw-animate-modal-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div
        className="cw-bg-white cw-rounded-lg cw-shadow-xl cw-w-full cw-max-w-[400px] cw-mx-4 cw-p-6 cw-relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="cw-absolute cw-top-3 cw-right-3 cw-text-gray-400 hover:cw-text-gray-600 cw-bg-transparent cw-border-none cw-cursor-pointer cw-p-1"
        >
          <svg className="cw-w-5 cw-h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {activeMethod === 'picker' ? (
          <AuthMethodPicker onSelectMethod={handleSelectMethod} onOAuthToken={onOAuthToken} />
        ) : (
          <>
            <button
              type="button"
              onClick={() => setActiveMethod('picker')}
              className="cw-flex cw-items-center cw-gap-1 cw-text-sm cw-text-gray-500 hover:cw-text-gray-700 cw-bg-transparent cw-border-none cw-cursor-pointer cw-mb-4 cw-p-0"
            >
              <svg className="cw-w-4 cw-h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
              {messages.auth.back}
            </button>
            <h3
              id="auth-modal-title"
              className="cw-text-lg cw-font-semibold cw-text-gray-900 cw-text-center cw-mb-4"
            >
              {messages.auth.loginEmailTitle}
            </h3>
            <EmailLoginForm onLogin={onLogin} onSuccess={onClose} />
          </>
        )}
      </div>
    </div>
  );
};
