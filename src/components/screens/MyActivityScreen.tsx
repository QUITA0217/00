import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Edit3,
  Flag,
  MapPin,
  MessageSquare,
  Plus,
  Trash2,
} from 'lucide-react';
import { STATUS_LABELS } from '../../data/textbooks';
import { ContactRequest, IssueReport, ReleaseStatus, Textbook } from '../../types/textbook';
import { BookCover } from '../BookCover';
import { StatusBadge } from '../StatusBadge';

interface MyActivityScreenProps {
  ownedBooks: Textbook[];
  requests: ContactRequest[];
  reports: IssueReport[];
  onStartRelease: () => void;
  onSelectBook: (book: Textbook) => void;
  onEditBook: (book: Textbook) => void;
  onDeleteBook: (bookId: string) => void;
  onChangeStatus: (bookId: string, status: ReleaseStatus) => void;
  onOpenChat: (req: ContactRequest) => void;
  onCompleteTransaction: (req: ContactRequest) => void;
  onReportIssue: (contextTitle: string) => void;
  onCancelRequest: (requestId: string) => void;
}

export const MyActivityScreen: React.FC<MyActivityScreenProps> = ({
  ownedBooks,
  requests,
  reports,
  onStartRelease,
  onSelectBook,
  onEditBook,
  onDeleteBook,
  onChangeStatus,
  onOpenChat,
  onCompleteTransaction,
  onReportIssue,
  onCancelRequest,
}) => {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  return (
    <main className="w-full max-w-[1280px] mx-auto px-8 py-10 flex flex-col gap-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-outline-subtle pb-6">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">我的釋出與預約紀錄</h1>
          <p className="text-body-md text-on-surface-secondary">
            管理您發布的教材狀態、開啟模擬預約對話、確認面交交易完成或回報問題。
          </p>
        </div>
        <button
          type="button"
          onClick={onStartRelease}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2 rounded-md bg-primary text-on-primary font-label text-label-md whitespace-nowrap hover:opacity-90 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>新增釋出教材</span>
        </button>
      </div>

      {/* Contact / Pickup Requests */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-on-surface">已送出的面交預約</h2>
          <span className="text-body-sm text-on-surface-secondary tabular-nums">
            {requests.length} 筆
          </span>
        </div>

        {requests.length === 0 ? (
          <div className="bg-surface border border-outline-subtle rounded-lg p-10 text-center">
            <p className="text-body-md text-on-surface-secondary">
              尚無預約紀錄。點擊任一教材的「查看聯絡偏好與預約」即可送出交接請求並開啟模擬對話。
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {requests.map((req) => {
              const isCompleted = req.status === 'completed';
              return (
                <article
                  key={req.id}
                  className="bg-surface border border-outline-subtle rounded-lg p-6 flex flex-col gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-title text-title-md text-on-surface truncate">
                          {req.bookTitle}
                        </h3>
                        <span
                          className={`text-body-sm font-medium px-2 py-0.5 rounded-sm whitespace-nowrap ${
                            isCompleted
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-warning-container text-on-warning-container'
                          }`}
                        >
                          {isCompleted ? '交易已完成' : '待面交確認'}
                        </span>
                      </div>
                      <p className="text-body-sm text-on-surface-secondary tabular-nums">
                        單號 {req.code} · {req.bookPubInfo} · {req.priceLabel}
                      </p>
                    </div>
                    <span className="text-body-sm text-on-surface-secondary tabular-nums whitespace-nowrap">
                      {req.createdAt}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1.5 text-body-sm text-on-surface">
                    <p className="inline-flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      <span>地點：{req.location}</span>
                    </p>
                    <p className="inline-flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      <span>
                        {isCompleted
                          ? `完成於：${req.completedAt || req.createdAt}`
                          : `時段：${req.timeSlot}`}
                      </span>
                    </p>
                    {req.message && (
                      <p className="text-on-surface-secondary pt-1">備註：{req.message}</p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-outline-subtle flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenChat(req)}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-md bg-primary text-on-primary text-body-sm font-medium hover:opacity-90"
                      >
                        <MessageSquare className="w-4 h-4" aria-hidden="true" />
                        <span>開啟模擬對話</span>
                      </button>

                      {!isCompleted && (
                        <button
                          type="button"
                          onClick={() => onCompleteTransaction(req)}
                          className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-md bg-success text-white text-body-sm font-medium hover:opacity-90"
                        >
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          <span>完成面交</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onReportIssue(`預約紀錄 ${req.code}：${req.bookTitle}`)}
                        className="inline-flex items-center gap-1 text-body-sm text-error hover:underline"
                      >
                        <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>回報問題</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onCancelRequest(req.id)}
                        className="text-body-sm text-on-surface-secondary hover:text-error hover:underline"
                      >
                        移除
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Owned Listings */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-on-surface">我發布的教材</h2>
          <span className="text-body-sm text-on-surface-secondary tabular-nums">
            {ownedBooks.length} 筆
          </span>
        </div>

        {ownedBooks.length === 0 ? (
          <div className="bg-surface border border-outline-subtle rounded-lg p-10 text-center flex flex-col items-center gap-3">
            <p className="text-body-md text-on-surface-secondary">
              您目前還沒有發布過二手教科書。
            </p>
            <button
              type="button"
              onClick={onStartRelease}
              className="inline-flex items-center gap-1.5 text-label-md text-primary hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded"
            >
              <span>立即填寫釋出表單</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {ownedBooks.map((book) => (
              <article
                key={book.id}
                className="bg-surface border border-outline-subtle rounded-lg p-6 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between"
              >
                <div className="flex items-start gap-5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onSelectBook(book)}
                    className="w-24 shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-md"
                  >
                    <BookCover book={book} className="w-24 h-28" />
                  </button>
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onSelectBook(book)}
                        className="font-title text-title-md text-on-surface hover:text-primary text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded"
                      >
                        {book.title}
                      </button>
                      <StatusBadge status={book.status} />
                    </div>
                    <p className="text-body-sm text-on-surface-secondary tabular-nums">
                      {book.category} · {book.pubInfo} · {book.edition}
                    </p>
                    <p className="text-body-sm text-on-surface-secondary">
                      價格方式：{book.priceLabel} · 面交地點：{book.pickupSpot}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0 w-full md:w-auto justify-end">
                  <select
                    aria-label={`調整 ${book.title} 的釋出狀態`}
                    value={book.status}
                    onChange={(e) => onChangeStatus(book.id, e.target.value as ReleaseStatus)}
                    className="min-h-[40px] px-3 py-1.5 rounded-md bg-surface border border-outline text-body-sm text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {(['available', 'reserved', 'released'] as ReleaseStatus[]).map((st) => (
                      <option key={st} value={st}>
                        狀態：{STATUS_LABELS[st]}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => onEditBook(book)}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-md bg-surface text-on-surface border border-outline text-body-sm hover:bg-page transition-colors"
                  >
                    <Edit3 className="w-4 h-4" aria-hidden="true" />
                    <span>編輯</span>
                  </button>

                  {confirmDeleteId === book.id ? (
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteBook(book.id);
                          setConfirmDeleteId(null);
                        }}
                        className="min-h-[40px] px-4 py-1.5 rounded-md bg-error text-on-error text-body-sm font-medium hover:opacity-90"
                      >
                        確認刪除
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[40px] px-3 py-1.5 rounded-md bg-surface border border-outline text-body-sm text-on-surface hover:bg-page"
                      >
                        取消
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(book.id)}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-md bg-surface text-error border border-error/40 text-body-sm hover:bg-error-container transition-colors"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      <span>刪除</span>
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Submitted Error Reports */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-on-surface">已送出的錯誤回報紀錄</h2>
          <button
            type="button"
            onClick={() => onReportIssue('系統操作一般回報')}
            className="inline-flex items-center gap-1.5 text-label-md text-error hover:underline"
          >
            <Flag className="w-4 h-4" aria-hidden="true" />
            <span>新增問題回報</span>
          </button>
        </div>

        {reports.length === 0 ? (
          <div className="bg-surface border border-outline-subtle rounded-lg p-8 text-center">
            <p className="text-body-sm text-on-surface-secondary">
              目前沒有錯誤回報紀錄。若在預約對話或查詢過程中發生異常，可隨時點擊「回報錯誤」按鈕通知。
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {reports.map((rpt) => (
              <article
                key={rpt.id}
                className="bg-surface border border-outline-subtle rounded-lg p-5 flex flex-col gap-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-label text-label-md text-error inline-flex items-center gap-1.5">
                    <Flag className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{rpt.category}</span>
                  </span>
                  <span className="text-body-sm text-on-surface-secondary tabular-nums">
                    {rpt.createdAt}
                  </span>
                </div>
                <p className="text-body-sm text-on-surface-secondary">{rpt.contextTitle}</p>
                <p className="text-body-md text-on-surface">{rpt.description}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};
