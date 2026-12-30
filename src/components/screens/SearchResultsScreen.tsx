import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, LayoutGrid, List, Search, WifiOff, X } from 'lucide-react';
import {
  CATEGORY_OPTIONS,
  NOTE_LEVEL_OPTIONS,
  STATUS_LABELS,
  YEAR_OPTIONS,
} from '../../data/textbooks';
import { NoteLevel, ReleaseStatus, SearchFilters, SortOption, Textbook, ViewMode } from '../../types/textbook';
import { BookCover } from '../BookCover';
import { StatusBadge } from '../StatusBadge';

interface SearchResultsScreenProps {
  filters: SearchFilters;
  sortBy: SortOption;
  viewMode: ViewMode;
  results: Textbook[];
  savedIds: string[];
  onBackHome: () => void;
  onUpdateFilters: (next: SearchFilters) => void;
  onChangeSort: (next: SortOption) => void;
  onChangeViewMode: (next: ViewMode) => void;
  onClearFilters: () => void;
  onSelectBook: (book: Textbook) => void;
  onToggleSave: (bookId: string) => void;
  onSimulateError: () => void;
}

export const SearchResultsScreen: React.FC<SearchResultsScreenProps> = ({
  filters,
  sortBy,
  viewMode,
  results,
  savedIds,
  onBackHome,
  onUpdateFilters,
  onChangeSort,
  onChangeViewMode,
  onClearFilters,
  onSelectBook,
  onToggleSave,
  onSimulateError,
}) => {
  const [draftQuery, setDraftQuery] = useState(filters.query);

  useEffect(() => {
    setDraftQuery(filters.query);
  }, [filters.query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateFilters({ ...filters, query: draftQuery.trim() });
  };

  const hasActiveFilter =
    Boolean(filters.query) ||
    Boolean(filters.category) ||
    Boolean(filters.year) ||
    filters.status !== 'all' ||
    filters.noteLevel !== 'all';

  return (
    <main className="w-full max-w-[1280px] mx-auto px-8 py-10 flex flex-col gap-8">
      {/* Sub-header with search */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-outline-subtle pb-6">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-md bg-surface text-on-surface border border-outline font-label text-label-md whitespace-nowrap shrink-0 hover:bg-page transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>返回首頁</span>
          </button>
          <h1 className="font-headline text-headline-lg text-on-surface whitespace-nowrap">
            瀏覽與搜尋教材
          </h1>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex gap-2 items-center w-full max-w-lg">
          <div className="relative flex-1 min-w-0 flex items-center">
            <Search
              className="w-4 h-4 text-outline absolute left-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={draftQuery}
              onChange={(e) => setDraftQuery(e.target.value)}
              aria-label="搜尋書名、科目或課程"
              placeholder="輸入書名、課程、ISBN 或出版社"
              className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-md bg-surface border border-outline text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <button
            type="submit"
            className="shrink-0 inline-flex items-center justify-center min-h-[42px] px-6 py-2 rounded-md bg-primary text-on-primary font-label text-label-md whitespace-nowrap hover:opacity-90 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            搜尋
          </button>
        </form>
      </div>

      {/* Desktop 12-col layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside
          aria-label="篩選條件"
          className="lg:col-span-3 bg-surface border border-outline-subtle rounded-lg p-6 flex flex-col gap-5 lg:sticky lg:top-[96px]"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-on-surface">篩選條件</h2>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setDraftQuery('');
                  onClearFilters();
                }}
                className="text-label-md text-primary hover:underline whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded"
              >
                清除全部
              </button>
            )}
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface-secondary">科目／課程類型</span>
            <select
              value={filters.category}
              onChange={(e) => onUpdateFilters({ ...filters, category: e.target.value })}
              className="w-full min-h-[42px] px-3 py-2 rounded-md bg-surface border border-outline text-body-sm text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">全部科目</option>
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface-secondary">出版年份</span>
            <select
              value={filters.year}
              onChange={(e) => onUpdateFilters({ ...filters, year: e.target.value })}
              className="w-full min-h-[42px] px-3 py-2 rounded-md bg-surface border border-outline text-body-sm text-on-surface tabular-nums focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">全部年份</option>
              {YEAR_OPTIONS.map((year) => (
                <option key={year} value={year}>
                  {year} 年
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface-secondary">劃記與筆記程度</span>
            <select
              value={filters.noteLevel}
              onChange={(e) =>
                onUpdateFilters({ ...filters, noteLevel: e.target.value as NoteLevel | 'all' })
              }
              className="w-full min-h-[42px] px-3 py-2 rounded-md bg-surface border border-outline text-body-sm text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">不限程度</option>
              {NOTE_LEVEL_OPTIONS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </label>

          <fieldset className="flex flex-col gap-1.5">
            <legend className="font-label text-label-md text-on-surface-secondary mb-1">
              釋出狀態
            </legend>
            <div className="flex flex-col gap-1">
              {(['all', 'available', 'reserved', 'released'] as Array<ReleaseStatus | 'all'>).map(
                (st) => (
                  <label
                    key={st}
                    className="inline-flex items-center gap-2.5 text-body-sm text-on-surface cursor-pointer min-h-[34px]"
                  >
                    <input
                      type="radio"
                      name="filter_status"
                      value={st}
                      checked={filters.status === st}
                      onChange={() => onUpdateFilters({ ...filters, status: st })}
                      className="text-primary focus:ring-primary"
                    />
                    <span>{st === 'all' ? '全部狀態' : STATUS_LABELS[st]}</span>
                  </label>
                )
              )}
            </div>
          </fieldset>

          <div className="pt-4 border-t border-outline-subtle">
            <button
              type="button"
              onClick={onSimulateError}
              className="w-full inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 rounded-md bg-page text-on-surface-secondary border border-outline-subtle text-body-sm hover:border-outline hover:text-on-surface transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>預覽離線錯誤狀態</span>
            </button>
          </div>
        </aside>

        {/* Results Column */}
        <section className="lg:col-span-9 flex flex-col gap-5">
          {/* Toolbar */}
          <div className="bg-surface border border-outline-subtle rounded-lg px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
            <p className="text-body-sm text-on-surface-secondary">
              {filters.query ? (
                <>
                  「<span className="text-on-surface font-medium">{filters.query}</span>」共找到{' '}
                  <strong className="text-on-surface tabular-nums">{results.length}</strong> 本
                </>
              ) : (
                <>
                  共顯示 <strong className="text-on-surface tabular-nums">{results.length}</strong> 本教材
                </>
              )}
            </p>

            <div className="flex items-center gap-3">
              <select
                value={sortBy}
                onChange={(e) => onChangeSort(e.target.value as SortOption)}
                aria-label="排序方式"
                className="min-h-[38px] px-3 py-1.5 rounded-md bg-surface border border-outline-subtle text-body-sm text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="newest">排序：最新收錄</option>
                <option value="year_desc">排序：出版年份新→舊</option>
                <option value="title_asc">排序：書名筆劃</option>
              </select>

              <div
                className="inline-flex items-center p-1 bg-page border border-outline-subtle rounded-md"
                role="group"
                aria-label="檢視模式"
              >
                <button
                  type="button"
                  onClick={() => onChangeViewMode('grid')}
                  aria-label="格狀檢視"
                  aria-pressed={viewMode === 'grid'}
                  className={`p-1.5 rounded transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-surface text-primary border border-outline-subtle'
                      : 'text-on-surface-secondary hover:text-on-surface'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onChangeViewMode('list')}
                  aria-label="列表檢視"
                  aria-pressed={viewMode === 'list'}
                  className={`p-1.5 rounded transition-colors ${
                    viewMode === 'list'
                      ? 'bg-surface text-primary border border-outline-subtle'
                      : 'text-on-surface-secondary hover:text-on-surface'
                  }`}
                >
                  <List className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Removable active filters */}
          {hasActiveFilter && (
            <div className="flex flex-wrap items-center gap-2 text-body-sm">
              {filters.category && (
                <button
                  type="button"
                  onClick={() => onUpdateFilters({ ...filters, category: '' })}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-static-badge text-on-static-badge hover:bg-outline-subtle"
                >
                  <span>{filters.category.split('｜')[0]}</span>
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
              {filters.year && (
                <button
                  type="button"
                  onClick={() => onUpdateFilters({ ...filters, year: '' })}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-static-badge text-on-static-badge hover:bg-outline-subtle tabular-nums"
                >
                  <span>{filters.year} 年</span>
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
              {filters.noteLevel !== 'all' && (
                <button
                  type="button"
                  onClick={() => onUpdateFilters({ ...filters, noteLevel: 'all' })}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-static-badge text-on-static-badge hover:bg-outline-subtle"
                >
                  <span>{filters.noteLevel}</span>
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
              {filters.status !== 'all' && (
                <button
                  type="button"
                  onClick={() => onUpdateFilters({ ...filters, status: 'all' })}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-static-badge text-on-static-badge hover:bg-outline-subtle"
                >
                  <span>{STATUS_LABELS[filters.status]}</span>
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {/* Grid vs List view */}
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {results.map((book) => {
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
                    aria-label={`查看 ${book.title} 詳情`}
                    className="group bg-surface border border-outline-subtle rounded-lg p-4 flex flex-col gap-3.5 cursor-pointer transition-colors duration-state-change ease-state-change hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <div className="relative">
                      <BookCover book={book} className="w-full h-52" />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSave(book.id);
                        }}
                        aria-label={isSaved ? `取消收藏 ${book.title}` : `收藏 ${book.title}`}
                        aria-pressed={isSaved}
                        className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-md border flex items-center justify-center transition-colors ${
                          isSaved
                            ? 'bg-primary border-primary text-white'
                            : 'bg-surface/95 border-outline-subtle text-on-surface-secondary hover:border-primary hover:text-primary'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex flex-col gap-1 flex-1">
                      <h2 className="font-title text-title-md text-on-surface text-balance leading-snug group-hover:text-primary transition-colors">
                        {book.title}
                      </h2>
                      <p className="text-body-sm text-on-surface-secondary">
                        {book.department} · {book.edition}
                      </p>
                      <p className="text-body-sm text-on-surface-secondary tabular-nums">
                        {book.pubInfo} · {book.noteLevel}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-outline-subtle">
                      <StatusBadge status={book.status} />
                      <span className="text-label-md font-semibold text-on-surface tabular-nums">
                        {book.priceLabel}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {results.map((book) => {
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
                    aria-label={`查看 ${book.title} 詳情`}
                    className="group bg-surface border border-outline-subtle rounded-lg p-5 flex flex-col sm:flex-row gap-5 cursor-pointer transition-colors duration-state-change ease-state-change hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <div className="w-full sm:w-36 shrink-0">
                      <BookCover book={book} className="w-full h-44" />
                    </div>

                    <div className="flex flex-col gap-2 flex-1 min-w-0 justify-between">
                      <div className="flex flex-col gap-1">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <h2 className="font-title text-title-md text-on-surface text-balance group-hover:text-primary transition-colors">
                            {book.title}
                          </h2>
                          <div className="flex items-center gap-2">
                            <StatusBadge status={book.status} />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleSave(book.id);
                              }}
                              aria-label={isSaved ? `取消收藏 ${book.title}` : `收藏 ${book.title}`}
                              aria-pressed={isSaved}
                              className={`w-8 h-8 rounded-md border flex items-center justify-center transition-colors ${
                                isSaved
                                  ? 'bg-primary border-primary text-white'
                                  : 'bg-surface border-outline-subtle text-on-surface-secondary hover:border-primary hover:text-primary'
                              }`}
                            >
                              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                        <p className="text-body-sm text-on-surface-secondary">
                          {book.category} · {book.noteLevel} · {book.pickupSpot}
                        </p>
                        <p className="text-body-sm text-on-surface-secondary tabular-nums">
                          {book.pubInfo}｜{book.edition}
                        </p>
                        <p className="text-body-md text-on-surface text-pretty pt-1">
                          {book.condition}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-outline-subtle">
                        <span className="text-label-lg font-semibold text-on-surface tabular-nums">
                          {book.priceLabel}
                        </span>
                        <span className="inline-flex items-center gap-1 font-label text-label-md text-primary">
                          查看教材詳情
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
