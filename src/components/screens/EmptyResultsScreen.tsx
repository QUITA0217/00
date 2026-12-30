import React, { useRef, useState } from 'react';
import { ArrowLeft, SearchX } from 'lucide-react';

interface EmptyResultsScreenProps {
  query: string;
  onSearch: (nextQuery: string) => void;
  onClearFilters: () => void;
  onBackHome: () => void;
}

export const EmptyResultsScreen: React.FC<EmptyResultsScreenProps> = ({
  query,
  onSearch,
  onClearFilters,
  onBackHome,
}) => {
  const [draftQuery, setDraftQuery] = useState(query);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(draftQuery.trim());
  };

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

        <form onSubmit={handleSubmit} className="flex gap-2 items-center w-full max-w-lg">
          <input
            ref={inputRef}
            type="search"
            value={draftQuery}
            onChange={(e) => setDraftQuery(e.target.value)}
            aria-label="搜尋書名、科目或課程"
            className="flex-1 min-w-0 min-h-[42px] px-4 py-2 rounded-md bg-surface border border-outline text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <button
            type="submit"
            className="shrink-0 inline-flex items-center justify-center min-h-[42px] px-6 py-2 rounded-md bg-primary text-on-primary font-label text-label-md whitespace-nowrap hover:opacity-90 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            搜尋
          </button>
        </form>
      </div>

      <section className="max-w-2xl mx-auto w-full bg-surface border border-outline-subtle rounded-lg p-10 flex flex-col gap-6 my-4">
        <div className="flex items-center gap-3">
          <SearchX className="w-8 h-8 text-on-surface-secondary shrink-0" aria-hidden="true" />
          <h2 className="font-headline text-headline-md text-on-surface">找不到符合的教材</h2>
        </div>

        <p className="text-body-md text-on-surface-secondary text-pretty">
          目前沒有符合「{query || '目前條件'}」與目前篩選條件的示例教材。您可以嘗試以下方式：
        </p>

        <ul className="flex flex-col gap-2 text-body-md text-on-surface list-disc pl-6">
          <li>檢查書名拼字，或改用較短的書名關鍵字</li>
          <li>移除年份、劃記程度或版本篩選條件</li>
          <li>改以相近的科目或課程分類瀏覽</li>
        </ul>

        <div className="flex flex-wrap gap-4 pt-2">
          <button
            type="button"
            onClick={() => inputRef.current?.focus()}
            className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md whitespace-nowrap hover:opacity-90 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            修改搜尋
          </button>
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-md bg-surface text-primary border border-primary font-label text-label-md whitespace-nowrap hover:bg-page transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            清除篩選
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-md bg-surface text-on-surface border border-outline font-label text-label-md whitespace-nowrap hover:bg-page transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            回首頁
          </button>
        </div>
      </section>
    </main>
  );
};
