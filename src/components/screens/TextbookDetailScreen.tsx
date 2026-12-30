import React from 'react';
import { ArrowLeft, ArrowRight, Bookmark, Edit3, MapPin } from 'lucide-react';
import { Textbook } from '../../types/textbook';
import { BookCover } from '../BookCover';
import { StatusBadge } from '../StatusBadge';

interface TextbookDetailScreenProps {
  book: Textbook;
  relatedBooks: Textbook[];
  isSaved: boolean;
  onBackSearch: () => void;
  onToggleSave: (bookId: string) => void;
  onViewContact: () => void;
  onEditBook: (book: Textbook) => void;
  onSelectBook: (book: Textbook) => void;
}

export const TextbookDetailScreen: React.FC<TextbookDetailScreenProps> = ({
  book,
  relatedBooks,
  isSaved,
  onBackSearch,
  onToggleSave,
  onViewContact,
  onEditBook,
  onSelectBook,
}) => {
  return (
    <main className="w-full max-w-[1280px] mx-auto px-8 py-10 flex flex-col gap-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-subtle pb-6">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onBackSearch}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-md bg-surface text-on-surface border border-outline font-label text-label-md whitespace-nowrap shrink-0 hover:bg-page transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>返回搜尋</span>
          </button>
          <h1 className="font-headline text-headline-lg text-on-surface">教材詳情</h1>
        </div>

        {book.isUserOwned && (
          <button
            type="button"
            onClick={() => onEditBook(book)}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-md bg-surface text-on-surface border border-outline font-label text-label-md whitespace-nowrap hover:bg-page transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Edit3 className="w-4 h-4" aria-hidden="true" />
            <span>編輯這本書</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <figure className="lg:col-span-4 flex flex-col gap-3">
          <BookCover book={book} className="w-full h-[420px]" />
          <figcaption className="text-body-sm text-on-surface-secondary">
            {book.coverCaption || '示意封面圖（實際交接時可現場核對書況）'}
          </figcaption>
        </figure>

        <section className="lg:col-span-8 bg-surface border border-outline-subtle rounded-lg p-8 lg:p-10 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <p className="text-body-sm text-on-surface-secondary">{book.category}</p>
              <h2 className="font-headline text-[28px] leading-[38px] font-bold text-on-surface text-balance">
                {book.title}
              </h2>
            </div>
            <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
              <span className="font-headline text-headline-md text-primary tabular-nums whitespace-nowrap">
                {book.priceLabel}
              </span>
              <StatusBadge status={book.status} />
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-outline-subtle pt-6">
            <div className="flex flex-col gap-1">
              <dt className="text-label-md text-on-surface-secondary">出版年份／出版資訊</dt>
              <dd className="text-body-md text-on-surface tabular-nums">{book.pubInfo}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-label-md text-on-surface-secondary">版本／版次</dt>
              <dd className="text-body-md text-on-surface tabular-nums">{book.edition}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-label-md text-on-surface-secondary">ISBN 書碼</dt>
              <dd className="text-body-md text-on-surface tabular-nums">
                {book.isbn || '未填寫'}
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-label-md text-on-surface-secondary">任課老師（參考）</dt>
              <dd className={book.instructor ? 'text-body-md text-on-surface' : 'text-body-md text-on-surface-secondary'}>
                {book.instructor || '未填寫（僅作課程參考補充）'}
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-label-md text-on-surface-secondary">劃記與筆記程度</dt>
              <dd className="text-body-md text-on-surface">{book.noteLevel}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-label-md text-on-surface-secondary">建議校內面交地點</dt>
              <dd className="text-body-md text-on-surface inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <span>{book.pickupSpot}</span>
              </dd>
            </div>
            <div className="sm:col-span-2 flex flex-col gap-1">
              <dt className="text-label-md text-on-surface-secondary">書況摘要與補充說明</dt>
              <dd className="text-body-md text-on-surface text-pretty">{book.condition}</dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center gap-4 pt-6 border-t border-outline-subtle">
            <button
              type="button"
              onClick={onViewContact}
              className="inline-flex items-center justify-center min-h-[46px] px-8 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg whitespace-nowrap hover:opacity-90 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              查看聯絡偏好與預約
            </button>

            <button
              type="button"
              onClick={() => onToggleSave(book.id)}
              aria-pressed={isSaved}
              className={`inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-md border font-label text-label-lg whitespace-nowrap transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                isSaved
                  ? 'bg-page border-primary text-primary'
                  : 'bg-surface border-outline text-on-surface hover:bg-page'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
              <span>{isSaved ? '已加入收藏' : '收藏此書'}</span>
            </button>
          </div>
        </section>
      </div>

      {/* Related Textbooks */}
      {relatedBooks.length > 0 && (
        <section className="flex flex-col gap-5 pt-4 border-t border-outline-subtle">
          <h2 className="font-headline text-headline-md text-on-surface">其他同學也在找的教材</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedBooks.map((item) => (
              <article
                key={item.id}
                onClick={() => onSelectBook(item)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectBook(item);
                  }
                }}
                tabIndex={0}
                role="button"
                className="group bg-surface border border-outline-subtle rounded-lg p-4 flex gap-4 cursor-pointer hover:border-primary transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <BookCover book={item} className="w-24 h-28 shrink-0" />
                <div className="flex flex-col justify-between gap-1 min-w-0 flex-1">
                  <div>
                    <h3 className="font-title text-[16px] leading-snug font-semibold text-on-surface line-clamp-2 group-hover:text-primary transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-body-sm text-on-surface-secondary tabular-nums mt-1">
                      {item.year} 年 · {item.edition}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-label-md font-semibold text-on-surface tabular-nums">
                      {item.priceLabel}
                    </span>
                    <ArrowRight className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
