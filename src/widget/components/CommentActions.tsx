import React, { useState, useEffect, useRef } from 'react';

interface CommentActionsProps {
  canEdit: boolean;
  canDelete: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

export const CommentActions: React.FC<CommentActionsProps> = ({
  canEdit,
  canDelete,
  onEdit,
  onDelete,
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  return (
    <div className="cw-relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="cw-bg-transparent cw-border-none cw-cursor-pointer cw-text-gray-400 hover:cw-text-gray-600 cw-p-1 cw-transition-colors"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <circle cx="3" cy="8" r="1.5" />
          <circle cx="8" cy="8" r="1.5" />
          <circle cx="13" cy="8" r="1.5" />
        </svg>
      </button>

      {open && (
        <div className="cw-absolute cw-right-0 cw-top-full cw-mt-1 cw-bg-white cw-border cw-border-gray-200 cw-rounded-md cw-shadow-lg cw-z-10 cw-min-w-[120px]">
          {canEdit && (
            <button
              type="button"
              onClick={() => {
                onEdit();
                setOpen(false);
              }}
              className="cw-w-full cw-text-left cw-px-3 cw-py-2 cw-text-sm cw-text-gray-700 hover:cw-bg-gray-100 cw-bg-transparent cw-border-none cw-cursor-pointer"
            >
              Edit
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              onClick={() => {
                onDelete();
                setOpen(false);
              }}
              className="cw-w-full cw-text-left cw-px-3 cw-py-2 cw-text-sm cw-text-red-600 hover:cw-bg-gray-100 cw-bg-transparent cw-border-none cw-cursor-pointer"
            >
              Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
};
