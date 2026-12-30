import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Flag, X } from 'lucide-react';

interface ReportIssueModalProps {
  open: boolean;
  contextTitle: string;
  onSubmitReport: (payload: {
    contextTitle: string;
    category: string;
    description: string;
  }) => Promise<void>;
  onClose: () => void;
}

const REPORT_CATEGORIES = [
  '預約訊息傳送失敗',
  '書籍資訊與實物不符',
  '面交時段協調異常',
  '頁面顯示或連線錯誤',
  '其他問題建議',
] as const;

export const ReportIssueModal: React.FC<ReportIssueModalProps> = ({
  open,
  contextTitle,
  onSubmitReport,
  onClose,
}) => {
  const [category, setCategory] = useState<string>(REPORT_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setSubmitted(false);
    setDescription('');
    setCategory(REPORT_CATEGORIES[0]);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await onSubmitReport({
        contextTitle,
        category,
        description: description.trim(),
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : '回報送出失敗，請稍後再試。');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-surface border border-outline-subtle rounded-lg p-6 flex flex-col gap-5 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Flag className="w-5 h-5 text-error shrink-0" aria-hidden="true" />
            <h2 id="report-modal-title" className="font-title text-title-md text-on-surface">
              錯誤與問題回報
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉問題回報視窗"
            className="p-1.5 rounded-md text-outline hover:text-on-surface hover:bg-page"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div className="flex flex-col gap-4">
            <div
              role="status"
              className="rounded-md bg-success-container border border-success p-5 flex items-start gap-3"
            >
              <CheckCircle2 className="w-6 h-6 text-success shrink-0 mt-0.5" aria-hidden="true" />
              <div className="flex flex-col gap-1">
                <p className="font-label text-label-lg text-on-success-container">
                  回報已送出，感謝您的協助
                </p>
                <p className="text-body-sm text-on-success-container">
                  問題類型：{category}。您可於「我的釋出與預約」底部檢視已回報紀錄。
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] px-6 py-2 rounded-md bg-primary text-on-primary font-label text-label-md hover:opacity-90"
              >
                返回畫面
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <p className="text-body-sm text-on-surface-secondary">
              關聯項目：<span className="text-on-surface font-medium">{contextTitle}</span>
            </p>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">問題類型</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-md bg-surface border border-outline text-body-sm text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {REPORT_CATEGORIES.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                問題說明 <span className="text-error">*</span>
              </span>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (error) setError('');
                }}
                placeholder="請說明剛才操作的步驟或看到的錯誤訊息..."
                aria-invalid={Boolean(error)}
                className={`w-full px-4 py-3 rounded-md text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 ${
                  error
                    ? 'bg-error-container border border-error focus:border-error focus:ring-error'
                    : 'bg-surface border border-outline focus:border-primary focus:ring-primary'
                }`}
              />
              {error && (
                <span role="alert" className="inline-flex items-center gap-1 text-body-sm text-error">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </span>
              )}
            </label>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-outline-subtle">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] px-5 py-2 rounded-md bg-surface border border-outline text-on-surface font-label text-label-md hover:bg-page"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-6 py-2 rounded-md bg-error text-on-error font-label text-label-md hover:opacity-90 disabled:opacity-60"
              >
                <Flag className="w-4 h-4" aria-hidden="true" />
                <span>{submitting ? '送出中...' : '送出錯誤回報'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
