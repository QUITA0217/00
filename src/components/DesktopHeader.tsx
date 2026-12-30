import React from 'react';
import { BookOpen, Plus } from 'lucide-react';
import { ScreenId } from '../types/textbook';

interface DesktopHeaderProps {
  currentScreen: ScreenId;
  savedCount: number;
  ownedCount: number;
  requestCount: number;
  onNavigate: (screen: ScreenId) => void;
  onStartRelease: () => void;
}

export const DesktopHeader: React.FC<DesktopHeaderProps> = ({
  currentScreen,
  savedCount,
  ownedCount,
  requestCount,
  onNavigate,
  onStartRelease,
}) => {
  const isBrowseActive = ['W1-D', 'W2-D', 'W2-E1-D', 'W2-E2-D', 'W3-D'].includes(currentScreen);
  const myActivityCount = ownedCount + requestCount;

  const linkClass = (active: boolean) =>
    `relative py-2 text-label-md whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded ${
      active
        ? 'text-primary font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-primary'
        : 'text-on-surface-secondary hover:text-on-surface'
    }`;

  return (
    <header className="sticky top-0 z-30 w-full bg-surface/95 backdrop-blur border-b border-outline-subtle">
      <div className="w-full max-w-[1280px] mx-auto px-8 h-[72px] flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onNavigate('W0-D')}
          className="inline-flex items-center gap-3 text-left whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded"
        >
          <BookOpen className="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
          <span className="font-headline text-title-md text-on-surface tracking-tight">
            校園二手教科書
          </span>
        </button>

        <nav aria-label="主要導覽" className="hidden md:flex items-center gap-8">
          <button
            type="button"
            onClick={() => onNavigate('W0-D')}
            className={linkClass(currentScreen === 'W0-D')}
          >
            首頁
          </button>
          <button
            type="button"
            onClick={() => onNavigate('W1-D')}
            className={linkClass(isBrowseActive)}
          >
            瀏覽教材
          </button>
          <button
            type="button"
            onClick={() => onNavigate('SAVED')}
            className={linkClass(currentScreen === 'SAVED')}
          >
            我的收藏{savedCount > 0 ? ` (${savedCount})` : ''}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('MINE')}
            className={linkClass(currentScreen === 'MINE')}
          >
            我的釋出與預約{myActivityCount > 0 ? ` (${myActivityCount})` : ''}
          </button>
        </nav>

        <button
          type="button"
          onClick={onStartRelease}
          className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2 rounded-md bg-primary text-on-primary font-label text-label-md whitespace-nowrap shrink-0 transition-opacity duration-state-change ease-state-change hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>釋出教材</span>
        </button>
      </div>
    </header>
  );
};
