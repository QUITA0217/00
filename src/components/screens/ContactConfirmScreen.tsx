import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CheckSquare,
  Flag,
  Info,
  MessageSquare,
  Square,
} from 'lucide-react';
import { PICKUP_IMAGE, PICKUP_SPOTS, TIME_SLOTS } from '../../data/textbooks';
import { ContactRequest, Textbook } from '../../types/textbook';
import { StatusBadge } from '../StatusBadge';

interface ContactConfirmScreenProps {
  book: Textbook;
  onBackBook: () => void;
  onBackSearch: () => void;
  onSubmitRequest: (payload: {
    bookId: string;
    location: string;
    timeSlot: string;
    message: string;
  }) => Promise<ContactRequest>;
  onOpenChat: (req: ContactRequest) => void;
  onCompleteTransaction: (req: ContactRequest) => void;
  onReportIssue: (contextTitle: string) => void;
  onTriggerError: (title: string, message: string, detail: string, onRetry: () => void) => void;
  onOpenMine: () => void;
}

const CHECKLIST_ITEMS = [
  '確認版本號與出版年份是否符合本學期課程要求',
  '確認書況摘要與劃記程度是否可接受',
  '同意於校內公共空間與白天時段進行交接',
];

export const ContactConfirmScreen: React.FC<ContactConfirmScreenProps> = ({
  book,
  onBackBook,
  onBackSearch,
  onSubmitRequest,
  onOpenChat,
  onCompleteTransaction,
  onReportIssue,
  onTriggerError,
  onOpenMine,
}) => {
  const [checked, setChecked] = useState<boolean[]>([true, true, true]);
  const [location, setLocation] = useState<string>(book.pickupSpot || PICKUP_SPOTS[0]);
  const [timeSlot, setTimeSlot] = useState<string>(TIME_SLOTS[0]);
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdReq, setCreatedReq] = useState<ContactRequest | null>(null);

  const allChecked = checked.every(Boolean);

  const toggleItem = (idx: number) => {
    setFormError('');
    setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const createReservation = async () => {
    setSubmitting(true);
    try {
      const req = await onSubmitRequest({
        bookId: book.id,
        location,
        timeSlot,
        message: message.trim(),
      });
      setCreatedReq(req);
      setFormError('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : '預約建立失敗，請稍後再試。');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allChecked) {
      setFormError('送出失敗：請先勾選上方所有聯絡前確認事項。');
      return;
    }
    await createReservation();
  };

  const handleSimulateError = () => {
    setFormError('模擬預約送出失敗：伺服器回應逾時（錯誤代碼 E-504）。');
    onTriggerError(
      '預約送出失敗',
      '連線暫時逾時，尚未建立這筆面交預約。您的填寫內容已保留，可點擊重試或回報此問題。',
      '錯誤代碼：E-504 · 系統暫時無法寫入預約紀錄',
      () => {
        if (allChecked) {
          createReservation();
        }
      }
    );
  };

  return (
    <main className="w-full max-w-[1280px] mx-auto px-8 py-10 flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-subtle pb-6">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onBackBook}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-md bg-surface text-on-surface border border-outline font-label text-label-md whitespace-nowrap shrink-0 hover:bg-page transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>返回教材</span>
          </button>
          <h1 className="font-headline text-headline-lg text-on-surface">聯絡前確認與預約</h1>
        </div>

        <button
          type="button"
          onClick={() => onReportIssue(`聯絡預約頁面：${book.title}`)}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-md bg-surface text-error border border-error/40 text-label-md whitespace-nowrap hover:bg-error-container transition-colors"
        >
          <Flag className="w-4 h-4" aria-hidden="true" />
          <span>回報錯誤</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 flex flex-col gap-6">
          <section className="bg-surface border border-outline-subtle rounded-lg p-6 flex flex-col gap-2">
            <span className="text-label-md text-on-surface-secondary">確認教材摘要</span>
            <h2 className="font-title text-title-md text-on-surface text-balance">{book.title}</h2>
            <p className="text-body-md text-on-surface-secondary tabular-nums">
              {book.pubInfo}｜{book.edition}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <StatusBadge status={book.status} />
              <span className="text-label-lg font-semibold text-on-surface tabular-nums">
                {book.priceLabel}
              </span>
            </div>
          </section>

          <figure className="rounded-lg overflow-hidden border border-outline-subtle bg-surface">
            <img
              src={PICKUP_IMAGE}
              alt="校內圖書館大廳與公共閱覽區示意圖"
              referrerPolicy="no-referrer"
              className="w-full h-52 object-cover"
            />
            <figcaption className="p-4 text-body-sm text-on-surface-secondary">
              建議選擇圖書館大廳、學生活動中心或系館川堂等開放明亮之公共空間面交。
            </figcaption>
          </figure>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-6">
          <section
            role="status"
            className="bg-surface border border-outline-subtle rounded-lg p-5 flex items-start gap-3"
          >
            <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <h3 className="font-label text-label-lg text-on-surface">
                釋出者聯絡偏好與隱私保護
              </h3>
              <p className="text-body-sm text-on-surface-secondary text-pretty">
                {book.contactPreference}
              </p>
            </div>
          </section>

          {createdReq ? (
            <section
              role="status"
              className="bg-success-container border border-success rounded-lg p-8 flex flex-col gap-5"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-7 h-7 text-success shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex flex-col gap-1">
                  <h2 className="font-headline text-headline-md text-on-success-container">
                    預約成功！單號 {createdReq.code}
                  </h2>
                  <p className="text-body-md text-on-success-container">
                    地點：{createdReq.location} · 時段：{createdReq.timeSlot}
                  </p>
                  <p className="text-body-sm text-on-success-container/90">
                    預約紀錄已建立，您可以立即開啟模擬對話確認交接細節，或在完成面交後標記「交易成功」。
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenChat(createdReq)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-6 py-2 rounded-md bg-primary text-on-primary font-label text-label-md whitespace-nowrap hover:opacity-90"
                >
                  <MessageSquare className="w-4 h-4" aria-hidden="true" />
                  <span>開啟預約對話</span>
                </button>
                <button
                  type="button"
                  onClick={() => onCompleteTransaction(createdReq)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-6 py-2 rounded-md bg-success text-white font-label text-label-md whitespace-nowrap hover:opacity-90"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>確認完成面交交易</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenMine}
                  className="inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-md bg-surface text-primary border border-primary font-label text-label-md whitespace-nowrap hover:bg-page"
                >
                  前往預約紀錄
                </button>
                <button
                  type="button"
                  onClick={onBackSearch}
                  className="inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-md bg-surface text-on-surface border border-outline font-label text-label-md whitespace-nowrap hover:bg-page"
                >
                  繼續瀏覽
                </button>
              </div>
            </section>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-surface border border-outline-subtle rounded-lg p-8 flex flex-col gap-6"
            >
              {formError && (
                <div
                  role="alert"
                  className="rounded-md bg-error-container border border-error p-4 flex items-start justify-between gap-3 text-body-sm text-on-error-container"
                >
                  <span className="inline-flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-error shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{formError}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onReportIssue(`預約表單錯誤：${book.title}`)}
                    className="text-error underline whitespace-nowrap shrink-0"
                  >
                    回報錯誤
                  </button>
                </div>
              )}

              <div className="flex flex-col gap-3">
                <h3 className="font-title text-title-md text-on-surface">
                  1. 聯絡前建議確認事項
                </h3>
                <ul className="flex flex-col gap-2 text-body-md text-on-surface">
                  {CHECKLIST_ITEMS.map((item, idx) => (
                    <li key={item}>
                      <button
                        type="button"
                        onClick={() => toggleItem(idx)}
                        aria-pressed={checked[idx]}
                        className="w-full text-left flex items-center gap-2.5 min-h-[38px] rounded hover:bg-page px-2 py-1 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      >
                        {checked[idx] ? (
                          <CheckSquare className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                        ) : (
                          <Square className="w-5 h-5 text-outline shrink-0" aria-hidden="true" />
                        )}
                        <span>{item}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-outline-subtle">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">偏好面交地點</span>
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 rounded-md bg-surface border border-outline text-body-sm text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {PICKUP_SPOTS.map((spot) => (
                      <option key={spot} value={spot}>
                        {spot}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">偏好交接時段</span>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 rounded-md bg-surface border border-outline text-body-sm text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="sm:col-span-2 flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">
                    給釋出者的備註（選填）
                  </span>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="例如：請問這週三中午 12:30 方便在圖書館一樓核對書況嗎？"
                    className="w-full px-4 py-3 rounded-md bg-surface border border-outline text-body-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center min-h-[46px] px-8 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg whitespace-nowrap hover:opacity-90 disabled:opacity-60 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {submitting ? '預約送出中...' : '送出面交預約'}
                </button>
                <button
                  type="button"
                  onClick={handleSimulateError}
                  className="inline-flex items-center justify-center min-h-[46px] px-5 py-2.5 rounded-md bg-surface text-error border border-error/50 font-label text-label-md whitespace-nowrap hover:bg-error-container transition-colors"
                >
                  測試錯誤彈窗
                </button>
                <button
                  type="button"
                  onClick={onBackBook}
                  className="inline-flex items-center justify-center min-h-[46px] px-5 py-2.5 rounded-md bg-surface text-on-surface border border-outline font-label text-label-md whitespace-nowrap hover:bg-page transition-colors"
                >
                  返回教材
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
};
