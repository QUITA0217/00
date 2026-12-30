import React from 'react';
import { ArrowLeft, WifiOff } from 'lucide-react';
import { SearchFilters } from '../../types/textbook';
import { splitCategory, STATUS_LABELS } from '../../data/textbooks';

interface SearchErrorScreenProps {
  filters: SearchFilters;
  onRetry: () => void;
  onBackHome: () => void;
}

export const SearchErrorScreen: React.FC<SearchErrorScreenProps> = ({
  filters,
  onRetry,
  onBackHome,
}) => {
  const displayQuery = filters.query || '資料結構';
  const displayDepartment = filters.category
    ? splitCategory(filters.category).department
    : '資訊工程系';
  const displayYear = filters.year ? `${filters.year} 年` : '2023 年';

  return (
    <main className="w-full max-w-[1280px] mx-auto px-8 py-10 flex flex-col gap-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-outline-subtle pb-6">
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
            搜尋結果
          </h1>
        </div>

        <div className="flex items-center gap-2 w-full max-w-lg">
          <input
            type="search"
            value={displayQuery}
            readOnly
            aria-label="搜尋關鍵字（已保留）"
            className="flex-1 min-w-0 min-h-[42px] px-4 py-2 rounded-md bg-surface border border-outline text-body-md text-on-surface"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside
          aria-label="已保留的篩選條件"
          className="lg:col-span-4 bg-surface border border-outline-subtle rounded-lg p-6 flex flex-col gap-4"
        >
          <h2 className="font-title text-title-md text-on-surface">已保留的篩選條件</h2>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center px-2.5 py-1 rounded-sm bg-static-badge text-on-static-badge text-label-md">
              科目：{displayDepartment}
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-sm bg-static-badge text-on-static-badge text-label-md tabular-nums">
              年份：{displayYear}
            </span>
            {filters.status !== 'all' && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-sm bg-static-badge text-on-static-badge text-label-md">
                狀態：{STATUS_LABELS[filters.status]}
              </span>
            )}
          </div>
        </aside>

        <div className="lg:col-span-8 flex flex-col gap-6">
          <section
            role="alert"
            className="bg-error-container border border-error rounded-lg p-8 flex flex-col gap-4"
          >
            <div className="flex items-start gap-4">
              <WifiOff className="w-7 h-7 text-error shrink-0 mt-0.5" aria-hidden="true" />
              <div className="flex flex-col gap-1">
                <h2 className="font-headline text-headline-md text-on-error-container">
                  目前無法載入搜尋結果
                </h2>
                <p className="text-body-md text-on-error-container text-pretty">
                  連線暫時中斷或查詢逾時，請稍後再試。您輸入的搜尋詞「{displayQuery}」與篩選條件已完整保留，無需重新填寫。
                </p>
              </div>
            </div>
          </section>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center justify-center min-h-[44px] px-8 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg whitespace-nowrap hover:opacity-90 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              重試
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center justify-center min-h-[44px] px-8 py-2.5 rounded-md bg-surface text-primary border border-primary font-label text-label-lg whitespace-nowrap hover:bg-page transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              返回首頁
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};
