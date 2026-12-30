import React, { useState } from 'react';
import { ArrowRight, Bookmark, MapPin, Search } from 'lucide-react';
import { CATEGORY_OPTIONS, HERO_IMAGE, PICKUP_IMAGE } from '../../data/textbooks';
import { Textbook } from '../../types/textbook';
import { BookCover } from '../BookCover';
import { StatusBadge } from '../StatusBadge';

interface HomeScreenProps {
  textbooks: Textbook[];
  savedIds: string[];
  initialQuery: string;
  onSearch: (query: string, category?: string) => void;
  onSelectBook: (book: Textbook) => void;
  onToggleSave: (bookId: string) => void;
  onOpenRelease: () => void;
  onSimulateError: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  textbooks,
  savedIds,
  initialQuery,
  onSearch,
  onSelectBook,
  onToggleSave,
  onOpenRelease,
  onSimulateError,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState('');

  const availableCount = textbooks.filter((b) => b.status === 'available').length;
  const freeCount = textbooks.filter((b) => b.priceLabel === '免費轉贈').length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query.trim(), category);
  };

  return (
    <main className="w-full max-w-[1280px] mx-auto px-8 py-10 flex flex-col gap-12">
      {/* 2-Column Desktop Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 bg-surface border border-outline-subtle rounded-lg p-8 lg:p-10 flex flex-col justify-between gap-8">
          <div className="flex flex-col gap-3">
            <p className="text-body-sm text-primary font-medium">
              校內教材交流平台
            </p>
            <h1 className="font-headline text-[34px] leading-[46px] font-bold tracking-tight text-on-surface text-balance">
              快速查找同學釋出的二手教科書，核對版本與書況
            </h1>
            <p className="text-body-md text-on-surface-secondary text-pretty max-w-2xl">
              依書名、系所科目、出版年份或劃記程度篩選課本，收藏感興趣的書目並預約校內日間公共空間面交。
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-7 relative flex items-center">
                <Search
                  className="w-5 h-5 text-outline absolute left-4 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="輸入書名、課程關鍵字、ISBN 或出版社"
                  aria-label="搜尋書名、科目或課程"
                  className="w-full min-h-[48px] pl-11 pr-4 py-3 rounded-md bg-surface border border-outline text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="sm:col-span-5">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  aria-label="選擇科目或課程類型"
                  className="w-full min-h-[48px] px-4 py-3 rounded-md bg-surface border border-outline text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">全部科目／課程類型</option>
                  {CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3 text-body-sm text-on-surface-secondary">
                <span>熱門關鍵字：</span>
                {['資料結構', '微積分', '資料庫', '經濟學'].map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => onSearch(kw, '')}
                    className="text-primary hover:underline whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded"
                  >
                    {kw}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-8 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg whitespace-nowrap shrink-0 transition-opacity duration-state-change ease-state-change hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span>搜尋教材</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </form>

          <div className="pt-5 border-t border-outline-subtle flex flex-wrap items-center gap-x-6 gap-y-2 text-body-sm text-on-surface-secondary">
            <span>
              目前收錄 <strong className="text-on-surface tabular-nums">{textbooks.length}</strong> 本
            </span>
            <span aria-hidden="true" className="text-outline-subtle">·</span>
            <span>
              可立即釋出 <strong className="text-on-surface tabular-nums">{availableCount}</strong> 本
            </span>
            <span aria-hidden="true" className="text-outline-subtle">·</span>
            <span>
              免費轉贈 <strong className="text-on-surface tabular-nums">{freeCount}</strong> 本
            </span>
          </div>
        </div>

        <figure className="lg:col-span-5 relative rounded-lg overflow-hidden border border-outline-subtle bg-static-badge min-h-[300px] lg:min-h-full">
          <img
            src={HERO_IMAGE}
            alt="陽光灑落的現代大學圖書館木質書桌，整齊堆放著多本專業教科書與筆記本"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/40 to-transparent p-6 pt-16 text-white flex flex-col gap-1">
            <span className="font-title text-title-md text-white">讓課本延續下一個學期</span>
            <span className="text-body-sm text-slate-200">
              免註冊繁瑣個資，確認版本後即可預約校內面交
            </span>
          </figcaption>
        </figure>
      </section>

      {/* Department Browse Row */}
      <section className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-headline text-headline-md text-on-surface">依系所與課程瀏覽</h2>
          <button
            type="button"
            onClick={() => onSearch('', '')}
            className="inline-flex items-center gap-1.5 text-label-md text-primary hover:underline whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded"
          >
            <span>瀏覽全部書目</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CATEGORY_OPTIONS.map((cat) => {
            const count = textbooks.filter((b) => b.category === cat).length;
            const avail = textbooks.filter(
              (b) => b.category === cat && b.status === 'available'
            ).length;
            const [dept, type] = cat.split('｜');
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSearch('', cat)}
                className="bg-surface border border-outline-subtle rounded-lg p-6 text-left flex flex-col gap-2 transition-colors duration-state-change ease-state-change hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span className="font-title text-title-md text-on-surface">{dept}</span>
                <span className="text-body-sm text-on-surface-secondary">
                  {type}
                </span>
                <span className="text-body-sm text-primary pt-2 border-t border-outline-subtle tabular-nums">
                  共 {count} 本 · {avail} 本可釋出
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Textbooks Grid */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-headline-md text-on-surface">近期收錄教材</h2>
            <p className="text-body-sm text-on-surface-secondary">
              點擊書卡查看完整版次、書況與面交偏好，或點擊右上書籤先加入收藏
            </p>
          </div>
          <div className="flex items-center gap-4 text-body-sm">
            <button
              type="button"
              onClick={() => onSearch('量子力學導論', '')}
              className="text-on-surface-secondary hover:text-primary hover:underline whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded"
            >
              測試查無結果畫面
            </button>
            <span aria-hidden="true" className="text-outline-subtle">·</span>
            <button
              type="button"
              onClick={onSimulateError}
              className="text-on-surface-secondary hover:text-primary hover:underline whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded"
            >
              預覽離線錯誤畫面
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {textbooks.slice(0, 6).map((book) => {
            const isSaved = savedIds.includes(book.id);
            return (
              <article
                key={book.id}
                onClick={() => onSelectBook(book)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectBook(book);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`查看 ${book.title} 教材詳情`}
                className="group bg-surface border border-outline-subtle rounded-lg p-5 flex flex-col gap-4 cursor-pointer transition-colors duration-state-change ease-state-change hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <div className="relative">
                  <BookCover book={book} className="w-full h-60" />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleSave(book.id);
                    }}
                    aria-label={isSaved ? `取消收藏 ${book.title}` : `收藏 ${book.title}`}
                    aria-pressed={isSaved}
                    className={`absolute top-3 right-3 w-9 h-9 rounded-md border flex items-center justify-center transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                      isSaved
                        ? 'bg-primary border-primary text-white'
                        : 'bg-surface/95 border-outline-subtle text-on-surface-secondary hover:border-primary hover:text-primary'
                    }`}
                  >
                    <Bookmark
                      className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <div className="flex flex-col gap-1.5 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-title text-title-md text-on-surface text-balance leading-snug group-hover:text-primary transition-colors">
                      {book.title}
                    </h3>
                  </div>
                  <p className="text-body-sm text-on-surface-secondary">
                    {book.department} · {book.courseType}
                  </p>
                  <p className="text-body-sm text-on-surface-secondary tabular-nums">
                    {book.pubInfo} · {book.edition} · {book.noteLevel}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-outline-subtle">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <StatusBadge status={book.status} />
                    <span className="text-label-md font-semibold text-on-surface tabular-nums whitespace-nowrap">
                      {book.priceLabel}
                    </span>
                  </div>
                  <span className="text-label-md text-primary inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    詳情
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Safe Campus Meetup Visual Guide */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-surface border border-outline-subtle rounded-lg overflow-hidden items-stretch">
        <div className="lg:col-span-6 min-h-[260px]">
          <img
            src={PICKUP_IMAGE}
            alt="明亮寬敞的大學圖書館公共空間與閱覽桌，適合白天進行安全面交"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="lg:col-span-6 p-8 lg:p-10 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-2">
            <p className="text-body-sm text-primary font-medium inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4" aria-hidden="true" />
              安心交接流程
            </p>
            <h2 className="font-headline text-headline-md text-on-surface text-balance">
              三步驟完成校內二手書交接
            </h2>
          </div>

          <ol className="flex flex-col gap-4 text-body-md text-on-surface">
            <li className="flex flex-col gap-0.5 pb-4 border-b border-outline-subtle">
              <span className="font-semibold text-on-surface">01. 比對課程版本與書況</span>
              <span className="text-body-sm text-on-surface-secondary">
                先確認出版年份、版次與劃記程度，避免買錯本學期用書。
              </span>
            </li>
            <li className="flex flex-col gap-0.5 pb-4 border-b border-outline-subtle">
              <span className="font-semibold text-on-surface">02. 填寫聯絡前確認與預約</span>
              <span className="text-body-sm text-on-surface-secondary">
                選擇圖書館大廳或學生活動中心等公共區域與白天時段，無須公開電話或個資。
              </span>
            </li>
            <li className="flex flex-col gap-0.5">
              <span className="font-semibold text-on-surface">03. 現場確認後更新狀態</span>
              <span className="text-body-sm text-on-surface-secondary">
                釋出者可隨時將書目狀態切換為「保留中」或「已釋出」，減少重複詢問。
              </span>
            </li>
          </ol>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={onOpenRelease}
              className="inline-flex items-center justify-center min-h-[44px] px-6 py-2 rounded-md bg-primary text-on-primary font-label text-label-md whitespace-nowrap hover:opacity-90 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              立即釋出手邊課本
            </button>
            <button
              type="button"
              onClick={() => onSearch('', '')}
              className="inline-flex items-center justify-center min-h-[44px] px-6 py-2 rounded-md bg-surface text-primary border border-primary font-label text-label-md whitespace-nowrap hover:bg-page transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              瀏覽所有教材
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};
