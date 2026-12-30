import React, { useEffect } from 'react';
import { CheckCircle2, MessageSquare, X } from 'lucide-react';
import { ContactRequest } from '../../types/textbook';

interface TransactionSuccessModalProps {
  open: boolean;
  mode: 'reservation' | 'transaction';
  request: ContactRequest | null;
  onOpenChat?: () => void;
  onOpenMine: () => void;
  onClose: () => void;
}

export const TransactionSuccessModal: React.FC<TransactionSuccessModalProps> = ({
  open,
  mode,
  request,
  onOpenChat,
  onOpenMine,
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

  if (!open || !request) return null;

  const isTransaction = mode === 'transaction';

  return (
    <div
      className="fixed inset-0 z-[55] flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="success-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-surface border border-success rounded-lg p-6 flex flex-col gap-5 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-success-container flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6 text-success" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-1">
              <h2 id="success-modal-title" className="font-title text-title-md text-on-surface">
                {isTransaction ? '面交交易完成！' : '預約成功！'}
              </h2>
              <p className="text-body-sm text-on-surface-secondary">
                {isTransaction
                  ? '已記錄本次教材交接完成，並將該書狀態更新為「已釋出」。'
                  : '已建立您的面交預約紀錄，您現在可以開啟模擬對話與釋出者確認細節。'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉成功訊息視窗"
            className="p-1.5 rounded-md text-outline hover:text-on-surface hover:bg-page"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <dl className="rounded-md bg-success-container/60 border border-success/30 p-4 flex flex-col gap-2 text-body-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-on-success-container/80">單據編號</dt>
            <dd className="font-medium text-on-success-container tabular-nums">{request.code}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-on-success-container/80">教材書名</dt>
            <dd className="font-medium text-on-success-container text-right truncate">
              {request.bookTitle}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-on-success-container/80">交接方式</dt>
            <dd className="font-medium text-on-success-container tabular-nums">
              {request.priceLabel}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-on-success-container/80">面交地點</dt>
            <dd className="font-medium text-on-success-container text-right">
              {request.location}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-on-success-container/80">
              {isTransaction ? '完成日期' : '預約時段'}
            </dt>
            <dd className="font-medium text-on-success-container tabular-nums text-right">
              {isTransaction ? request.completedAt || request.createdAt : request.timeSlot}
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-outline-subtle">
          {!isTransaction && onOpenChat && (
            <button
              type="button"
              onClick={onOpenChat}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-5 py-2 rounded-md bg-primary text-on-primary font-label text-label-md hover:opacity-90"
            >
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              <span>開啟預約對話</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenMine}
            className={`inline-flex items-center justify-center min-h-[42px] px-5 py-2 rounded-md font-label text-label-md ${
              isTransaction
                ? 'bg-primary text-on-primary hover:opacity-90'
                : 'bg-surface text-primary border border-primary hover:bg-page'
            }`}
          >
            前往預約紀錄
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center min-h-[42px] px-4 py-2 rounded-md bg-surface text-on-surface border border-outline font-label text-label-md hover:bg-page"
          >
            關閉
          </button>
        </div>
      </div>
    </div>
  );
};
