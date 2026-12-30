import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Textbook } from '../../types/textbook';
import { BookCover } from '../BookCover';
import { StatusBadge } from '../StatusBadge';

interface ReleaseSuccessScreenProps {
  book: Textbook;
  onBackHome: () => void;
  onReleaseAnother: () => void;
  onViewBook: () => void;
  onOpenMine: () => void;
}

export const ReleaseSuccessScreen: React.FC<ReleaseSuccessScreenProps> = ({
  book,
  onBackHome,
  onReleaseAnother,
  onViewBook,
  onOpenMine,
}) => {
  return (
    <main className="w-full max-w-[1280px] mx-auto px-8 py-12 flex flex-col gap-6">
      <div className="max-w-2xl mx-auto w-full flex flex-col gap-6">
        <section
          role="status"
          className="bg-success-container border border-success rounded-lg p-8 flex items-start gap-4"
        >
          <CheckCircle2 className="w-8 h-8 text-success shrink-0 mt-0.5" aria-hidden="true" />
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg text-on-success-container">
              教材資料已發布成功
            </h1>
            <p className="text-body-md text-on-success-container text-pretty">
              書目已加入本機平台清單，同學現在可以透過關鍵字與科目篩選找到這本書。
            </p>
          </div>
        </section>

        <section className="bg-surface border border-outline-subtle rounded-lg p-6 flex flex-col sm:flex-row gap-5 items-start">
          <BookCover book={book} className="w-28 h-36 shrink-0" />
          <div className="flex flex-col gap-1.5 min-w-0 flex-1">
            <h2 className="font-label text-label-md text-on-surface-secondary">已建立之教材摘要</h2>
            <p className="font-title text-title-md text-on-surface text-balance">{book.title}</p>
            <p className="text-body-sm text-on-surface-secondary tabular-nums">
              {book.pubInfo}｜{book.edition} · {book.noteLevel}
            </p>
            <p className="text-body-sm text-on-surface-secondary">
              建議面交地點：{book.pickupSpot}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <StatusBadge status={book.status} />
              <span className="text-label-lg font-semibold text-on-surface tabular-nums">
                {book.priceLabel}
              </span>
            </div>
          </div>
        </section>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={onViewBook}
            className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md whitespace-nowrap hover:opacity-90 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            查看教材詳情
          </button>
          <button
            type="button"
            onClick={onOpenMine}
            className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-md bg-surface text-primary border border-primary font-label text-label-md whitespace-nowrap hover:bg-page transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            管理我的釋出
          </button>
          <button
            type="button"
            onClick={onReleaseAnother}
            className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-md bg-surface text-on-surface border border-outline font-label text-label-md whitespace-nowrap hover:bg-page transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            再釋出一本
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-md bg-surface text-on-surface border border-outline font-label text-label-md whitespace-nowrap hover:bg-page transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            回首頁
          </button>
        </div>
      </div>
    </main>
  );
};
