import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Flag,
  MapPin,
  Send,
  WifiOff,
  X,
} from 'lucide-react';
import { ApiError } from '../../api/client';
import { ContactRequest } from '../../types/textbook';

interface PickupChatModalProps {
  request: ContactRequest | null;
  onClose: () => void;
  onSendMessage: (requestId: string, text: string, simulateFail: boolean) => Promise<void>;
  onCompleteTransaction: (request: ContactRequest) => void;
  onReportIssue: (contextTitle: string) => void;
  onSimulateSendError: (message: string, code: string, onRetry: () => void) => void;
}

export const PickupChatModal: React.FC<PickupChatModalProps> = ({
  request,
  onClose,
  onSendMessage,
  onCompleteTransaction,
  onReportIssue,
  onSimulateSendError,
}) => {
  const [draft, setDraft] = useState('');
  const [simulateFail, setSimulateFail] = useState(false);
  const [sending, setSending] = useState(false);
  const [inlineError, setInlineError] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!request) return;
    setInlineError('');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [request, onClose]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [request?.messages.length]);

  if (!request) return null;

  const isCompleted = request.status === 'completed';

  const sendViaApi = async (text: string, failFlag: boolean) => {
    setSending(true);
    try {
      await onSendMessage(request.id, text, failFlag);
      setDraft('');
      setInlineError('');
    } catch (err) {
      if (err instanceof ApiError) {
        setInlineError(err.message);
        if (failFlag) {
          onSimulateSendError(err.message, err.code || `HTTP-${err.status}`, () => {
            setSimulateFail(false);
            void sendViaApi(text, false);
          });
        }
      } else {
        setInlineError('無法連線至後端伺服器，請稍後再試。');
      }
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) {
      setInlineError('請輸入要傳送的對話內容。');
      return;
    }
    await sendViaApi(text, simulateFail);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="chat-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl h-[620px] max-h-[90vh] bg-surface border border-outline-subtle rounded-lg flex flex-col overflow-hidden shadow-xl"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-outline-subtle flex items-start justify-between gap-4 bg-surface">
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="chat-modal-title" className="font-title text-title-md text-on-surface truncate">
                預約模擬對話
              </h2>
              <span className="text-body-sm text-on-surface-secondary tabular-nums">
                · 編號 {request.code}
              </span>
              {isCompleted && (
                <span className="inline-flex items-center gap-1 text-body-sm text-success font-medium">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  交易已完成
                </span>
              )}
            </div>
            <p className="text-body-sm text-on-surface-secondary truncate">
              {request.bookTitle}（{request.priceLabel}）
            </p>
            <p className="text-body-sm text-on-surface-secondary inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
              <span>{request.location} · {request.timeSlot}</span>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onReportIssue(`預約對話：${request.bookTitle} (${request.code})`)}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-md bg-surface text-error border border-error/40 text-body-sm hover:bg-error-container transition-colors whitespace-nowrap"
            >
              <Flag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>錯誤回報</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="關閉對話視窗"
              className="p-1.5 rounded-md text-outline hover:text-on-surface hover:bg-page"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Message List */}
        <div className="flex-1 overflow-y-auto px-6 py-5 bg-page flex flex-col gap-3">
          {request.messages.map((msg) => {
            if (msg.sender === 'system') {
              return (
                <div
                  key={msg.id}
                  className="mx-auto text-center text-body-sm text-on-surface-secondary bg-surface border border-outline-subtle rounded-md px-4 py-2 max-w-md"
                >
                  {msg.text}
                </div>
              );
            }

            const isMe = msg.sender === 'me';
            return (
              <div
                key={msg.id}
                className={`flex flex-col gap-1 max-w-[80%] ${isMe ? 'self-end items-end' : 'self-start items-start'}`}
              >
                <span className="text-[12px] text-outline">
                  {isMe ? '我（預約者）' : '釋出者（匿名示意）'} · {msg.time}
                </span>
                <div
                  className={`px-4 py-2.5 rounded-lg text-body-sm leading-relaxed ${
                    isMe
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface border border-outline-subtle text-on-surface'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        {/* Inline Error Bar */}
        {inlineError && (
          <div
            role="alert"
            className="px-6 py-2.5 bg-error-container border-t border-error/30 flex items-center justify-between gap-3 text-body-sm text-on-error-container"
          >
            <span className="inline-flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{inlineError}</span>
            </span>
            <button
              type="button"
              onClick={() => onReportIssue(`對話傳送錯誤：${request.code}`)}
              className="text-error underline whitespace-nowrap shrink-0"
            >
              回報問題
            </button>
          </div>
        )}

        {/* Composer & Footer Controls */}
        <div className="px-6 py-4 border-t border-outline-subtle bg-surface flex flex-col gap-3">
          {!isCompleted && (
            <form onSubmit={handleSubmit} className="flex gap-2 items-center">
              <input
                type="text"
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  if (inlineError) setInlineError('');
                }}
                placeholder="輸入訊息確認面交時間、位置或書況..."
                className="flex-1 min-w-0 min-h-[42px] px-4 py-2 rounded-md bg-surface border border-outline text-body-sm text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-5 py-2 rounded-md bg-primary text-on-primary font-label text-label-md whitespace-nowrap shrink-0 hover:opacity-90 disabled:opacity-60"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{sending ? '送出中' : '送出'}</span>
              </button>
            </form>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 text-body-sm">
            {!isCompleted ? (
              <label className="inline-flex items-center gap-2 text-on-surface-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={simulateFail}
                  onChange={(e) => setSimulateFail(e.target.checked)}
                  className="text-error focus:ring-error"
                />
                <WifiOff className="w-3.5 h-3.5 text-outline" aria-hidden="true" />
                <span>模擬傳送失敗（測試錯誤彈窗與回報）</span>
              </label>
            ) : (
              <span className="text-success inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>已完成面交並更新書目狀態為「已釋出」</span>
              </span>
            )}

            {!isCompleted && (
              <button
                type="button"
                onClick={() => onCompleteTransaction(request)}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-md bg-success text-white font-label text-label-md whitespace-nowrap hover:opacity-90 transition-opacity"
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>確認完成面交交易</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
