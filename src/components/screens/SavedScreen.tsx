import React from 'react';
import { ArrowRight, Bookmark, Trash2 } from 'lucide-react';
import { Textbook } from '../../types/textbook';
import { BookCover } from '../BookCover';
import { StatusBadge } from '../StatusBadge';

interface SavedScreenProps {
  savedBooks: Textbook[];
  onSelectBook: (book: Textbook) => void;
  onRemoveSaved: (bookId: string) => void;
  onBrowseAll: () => void;
}

export const SavedScreen: React.FC<SavedScreenProps> = ({
  savedBooks,
  onSelectBook,
  onRemoveSaved,
  onBrowseAll,
}) => {
  return (
    <main className="w-full max-w-[1280px] mx-auto px-8 py-10 flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-outline-subtle pb-6">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">我的收藏書單</h1>
          <p className="text-body-md text-on-surface-secondary">
            暫存正在比較版本或等待確認的教科書，方便開學前統一聯繫。
          </p>
        </div>
        <span className="text-body-sm text-on-surface-secondary tabular-nums">
          共收藏 {savedBooks.length} 本
        </span>
      </div>

      {savedBooks.length === 0 ? (
        <section className="bg-surface border border-outline-subtle rounded-lg p-12 flex flex-col items-center justify-center text-center gap-4 max-w-2xl mx-auto w-full">
          <Bookmark className="w-10 h-10 text-outline" aria-hidden="true" />
          <h2 className="font-headline text-headline-md text-on-surface">尚未收藏任何教材</h2>
          <p className="text-body-md text-on-surface-secondary">
            在瀏覽教材或詳情頁點擊書籤按鈕，即可將感興趣的課本加入這份書單。
          </p>
          <button
            type="button"
            onClick={onBrowseAll}
            className="mt-2 inline-flex items-center justify-center min-h-[44px] px-8 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg whitespace-nowrap hover:opacity-90 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            前往瀏覽教材
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedBooks.map((book) => (
            <article
              key={book.id}
              className="bg-surface border border-outline-subtle rounded-lg p-5 flex flex-col gap-4"
            >
              <button
                type="button"
                onClick={() => onSelectBook(book)}
                className="text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-md"
              >
                <BookCover book={book} className="w-full h-56" />
              </button>

              <div className="flex flex-col gap-1.5 flex-1">
                <h2 className="font-title text-title-md text-on-surface text-balance leading-snug">
                  {book.title}
                </h2>
                <p className="text-body-sm text-on-surface-secondary">{book.category}</p>
                <p className="text-body-sm text-on-surface-secondary tabular-nums">
                  {book.pubInfo} · {book.edition}
                </p>
                <div className="flex items-center gap-2.5 pt-1">
                  <StatusBadge status={book.status} />
                  <span className="text-label-md font-semibold text-on-surface tabular-nums">
                    {book.priceLabel}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-3 border-t border-outline-subtle">
                <button
                  type="button"
                  onClick={() => onRemoveSaved(book.id)}
                  className="inline-flex items-center gap-1.5 text-body-sm text-error hover:underline whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-error rounded"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  <span>移除收藏</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectBook(book)}
                  className="inline-flex items-center gap-1 text-label-md text-primary hover:underline whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded"
                >
                  <span>查看詳情</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
};
