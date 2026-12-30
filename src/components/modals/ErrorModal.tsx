import React, { useEffect } from 'react';
import { AlertTriangle, Flag, RefreshCw, X } from 'lucide-react';

interface ErrorModalProps {
  open: boolean;
  title: string;
  message: string;
  detail?: string;
  onRetry?: () => void;
  onReport?: () => void;
  onClose: () => void;
}

export const ErrorModal: React.FC<ErrorModalProps> = ({
  open,
  title,
  message,
  detail,
  onRetry,
  onReport,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="error-modal-title"
        aria-describedby="error-modal-desc"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-surface border border-error rounded-lg p-6 flex flex-col gap-5 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-error-container flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 text-error" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-1">
              <h2 id="error-modal-title" className="font-title text-title-md text-on-surface">
                {title}
              </h2>
              <p id="error-modal-desc" className="text-body-sm text-on-surface-secondary text-pretty">
                {message}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="關閉錯誤視窗"
            className="p-1.5 rounded-md text-outline hover:text-on-surface hover:bg-page focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {detail && (
          <div className="rounded-md bg-error-container border border-error/30 px-4 py-3 text-body-sm text-on-error-container tabular-nums">
            {detail}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-outline-subtle">
          {onReport && (
            <button
              type="button"
              onClick={onReport}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-md bg-surface text-error border border-error/40 text-label-md hover:bg-error-container transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-error"
            >
              <Flag className="w-4 h-4" aria-hidden="true" />
              <span>回報錯誤</span>
            </button>
          )}
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-md bg-primary text-on-primary text-label-md hover:opacity-90 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>立即重試</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-md bg-surface text-on-surface border border-outline text-label-md hover:bg-page transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            關閉
          </button>
        </div>
      </div>
    </div>
  );
};
