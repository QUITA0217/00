import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { api } from './api/client';
import { DesktopHeader } from './components/DesktopHeader';
import { ErrorModal } from './components/modals/ErrorModal';
import { PickupChatModal } from './components/modals/PickupChatModal';
import { ReportIssueModal } from './components/modals/ReportIssueModal';
import { ServerLogsModal } from './components/modals/ServerLogsModal';
import { TransactionSuccessModal } from './components/modals/TransactionSuccessModal';
import { ContactConfirmScreen } from './components/screens/ContactConfirmScreen';
import { EmptyResultsScreen } from './components/screens/EmptyResultsScreen';
import { HomeScreen } from './components/screens/HomeScreen';
import { MyActivityScreen } from './components/screens/MyActivityScreen';
import { ReleaseFormScreen } from './components/screens/ReleaseFormScreen';
import { ReleaseSuccessScreen } from './components/screens/ReleaseSuccessScreen';
import { SavedScreen } from './components/screens/SavedScreen';
import { SearchErrorScreen } from './components/screens/SearchErrorScreen';
import { SearchResultsScreen } from './components/screens/SearchResultsScreen';
import { TextbookDetailScreen } from './components/screens/TextbookDetailScreen';
import {
  ContactRequest,
  IssueReport,
  ReleaseStatus,
  ScreenId,
  SearchFilters,
  SortOption,
  Textbook,
  ViewMode,
} from './types/textbook';

const VALID_SCREENS: ScreenId[] = [
  'W0-D',
  'W1-D',
  'W2-D',
  'W2-E1-D',
  'W2-E2-D',
  'W3-D',
  'W4-D',
  'W5-D',
  'SAVED',
  'MINE',
];

const DEFAULT_FILTERS: SearchFilters = {
  query: '',
  category: '',
  year: '',
  status: 'all',
  noteLevel: 'all',
};

function getInitialScreen(): ScreenId {
  const hash = window.location.hash.replace('#', '') as ScreenId;
  return VALID_SCREENS.includes(hash) ? hash : 'W0-D';
}

interface ErrorModalState {
  open: boolean;
  title: string;
  message: string;
  detail?: string;
  onRetry?: () => void;
  reportContext?: string;
}

interface SuccessModalState {
  open: boolean;
  mode: 'reservation' | 'transaction';
  request: ContactRequest | null;
}

export default function App() {
  const [textbooks, setTextbooks] = useState<Textbook[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [requests, setRequests] = useState<ContactRequest[]>([]);
  const [reports, setReports] = useState<IssueReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [bootError, setBootError] = useState<string | null>(null);

  const [screen, setScreen] = useState<ScreenId>(getInitialScreen);
  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS);
  const [searchResults, setSearchResults] = useState<Textbook[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [selectedBookId, setSelectedBookId] = useState<string>('');
  const [lastCreatedBookId, setLastCreatedBookId] = useState<string>('');
  const [editingBook, setEditingBook] = useState<Textbook | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Modal states
  const [activeChatRequestId, setActiveChatRequestId] = useState<string | null>(null);
  const [errorModal, setErrorModal] = useState<ErrorModalState>({
    open: false,
    title: '',
    message: '',
  });
  const [reportModal, setReportModal] = useState<{ open: boolean; contextTitle: string }>({
    open: false,
    contextTitle: '',
  });
  const [successModal, setSuccessModal] = useState<SuccessModalState>({
    open: false,
    mode: 'reservation',
    request: null,
  });
  const [logsModalOpen, setLogsModalOpen] = useState(false);
  const handleCloseLogs = useCallback(() => setLogsModalOpen(false), []);

  const loadBootstrap = async () => {
    setLoading(true);
    setBootError(null);
    try {
      const data = await api.bootstrap();
      setTextbooks(data.textbooks);
      setSearchResults(data.textbooks);
      setSavedIds(data.savedIds);
      setRequests(data.requests);
      setReports(data.reports);
      if (data.textbooks.length > 0) {
        setSelectedBookId((prev) =>
          prev && data.textbooks.some((b) => b.id === prev) ? prev : data.textbooks[0].id
        );
        setLastCreatedBookId((prev) =>
          prev && data.textbooks.some((b) => b.id === prev) ? prev : data.textbooks[0].id
        );
      }
    } catch (err) {
      setBootError(
        err instanceof Error
          ? err.message
          : '無法連線至 Express + SQLite 後端伺服器，請確認後端已啟動。'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadBootstrap();
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      const next = window.location.hash.replace('#', '') as ScreenId;
      if (VALID_SCREENS.includes(next)) {
        setScreen(next);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (msg: string) => setToast(msg);

  const navigate = (nextScreen: ScreenId) => {
    setScreen(nextScreen);
    if (window.location.hash !== `#${nextScreen}`) {
      window.history.pushState(null, '', `#${nextScreen}`);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openErrorModal = (
    title: string,
    message: string,
    detail?: string,
    onRetry?: () => void,
    reportContext?: string
  ) => {
    setErrorModal({
      open: true,
      title,
      message,
      detail,
      onRetry,
      reportContext: reportContext || title,
    });
  };

  const openReportModal = (contextTitle: string) => {
    setErrorModal((prev) => ({ ...prev, open: false }));
    setReportModal({ open: true, contextTitle });
  };

  const runSearch = async (nextFilters: SearchFilters) => {
    setFilters(nextFilters);
    try {
      const res = await api.searchTextbooks({
        q: nextFilters.query,
        category: nextFilters.category,
        year: nextFilters.year,
        status: nextFilters.status,
        noteLevel: nextFilters.noteLevel,
      });
      setSearchResults(res.textbooks);
      navigate(res.textbooks.length > 0 ? 'W1-D' : 'W2-E1-D');
    } catch (err) {
      navigate('W2-E2-D');
      openErrorModal(
        '查詢失敗',
        err instanceof Error ? err.message : '連線中斷，請稍後重試。',
        '來源：GET /api/textbooks',
        () => {
          setErrorModal((prev) => ({ ...prev, open: false }));
          void runSearch(nextFilters);
        },
        '搜尋 API 連線異常'
      );
    }
  };

  const sortedSearchResults = useMemo(() => {
    const sorted = [...searchResults];
    if (sortBy === 'year_desc') {
      sorted.sort((a, b) => Number(b.year) - Number(a.year));
    } else if (sortBy === 'title_asc') {
      sorted.sort((a, b) => a.title.localeCompare(b.title, 'zh-Hant'));
    } else {
      sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    return sorted;
  }, [searchResults, sortBy]);

  const savedBooks = useMemo(
    () => textbooks.filter((b) => savedIds.includes(b.id)),
    [textbooks, savedIds]
  );

  const ownedBooks = useMemo(
    () => textbooks.filter((b) => b.isUserOwned),
    [textbooks]
  );

  const selectedBook = useMemo(
    () => textbooks.find((b) => b.id === selectedBookId) || textbooks[0] || null,
    [textbooks, selectedBookId]
  );

  const relatedBooks = useMemo(
    () => (selectedBook ? textbooks.filter((b) => b.id !== selectedBook.id).slice(0, 3) : []),
    [textbooks, selectedBook]
  );

  const lastCreatedBook = useMemo(
    () => textbooks.find((b) => b.id === lastCreatedBookId) || textbooks[0] || null,
    [textbooks, lastCreatedBookId]
  );

  const activeChatRequest = useMemo(
    () => requests.find((r) => r.id === activeChatRequestId) || null,
    [requests, activeChatRequestId]
  );

  const handleClearFilters = () => {
    void runSearch(DEFAULT_FILTERS);
  };

  const handleSelectBook = (book: Textbook) => {
    setSelectedBookId(book.id);
    navigate('W2-D');
  };

  const handleToggleSave = async (bookId: string) => {
    try {
      const res = await api.toggleSaved(bookId);
      setSavedIds(res.savedIds);
      showToast(res.saved ? '已加入收藏（已寫入 SQLite）' : '已從收藏書單移除');
    } catch (err) {
      openErrorModal(
        '收藏更新失敗',
        err instanceof Error ? err.message : '無法更新收藏狀態，請稍後重試。',
        '來源：POST /api/saved/toggle'
      );
    }
  };

  const handleStartNewRelease = () => {
    setEditingBook(null);
    navigate('W4-D');
  };

  const handleEditBook = (book: Textbook) => {
    setEditingBook(book);
    navigate('W4-D');
  };

  const handleSubmitBook = async (payload: Record<string, unknown>, editId?: string) => {
    if (editId) {
      const updated = await api.updateTextbook(editId, payload);
      setTextbooks((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      setSearchResults((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      setEditingBook(null);
      setSelectedBookId(updated.id);
      showToast('已儲存教材修改（已寫入 SQLite）');
      navigate('W2-D');
    } else {
      const created = await api.createTextbook(payload);
      setTextbooks((prev) => [created, ...prev]);
      setSearchResults((prev) => [created, ...prev]);
      setLastCreatedBookId(created.id);
      setSelectedBookId(created.id);
      showToast('教材已發布並寫入 SQLite 資料庫');
      navigate('W5-D');
    }
  };

  const handleDeleteBook = async (bookId: string) => {
    try {
      await api.deleteTextbook(bookId);
      setTextbooks((prev) => prev.filter((b) => b.id !== bookId));
      setSearchResults((prev) => prev.filter((b) => b.id !== bookId));
      setSavedIds((prev) => prev.filter((id) => id !== bookId));
      showToast('已從 SQLite 刪除該筆教材');
    } catch (err) {
      openErrorModal(
        '刪除失敗',
        err instanceof Error ? err.message : '無法刪除這筆教材。',
        '來源：DELETE /api/textbooks/:id'
      );
    }
  };

  const handleChangeStatus = async (bookId: string, status: ReleaseStatus) => {
    try {
      const updated = await api.updateTextbookStatus(bookId, status);
      setTextbooks((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      setSearchResults((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      showToast('已更新釋出狀態（已寫入 SQLite）');
    } catch (err) {
      openErrorModal(
        '狀態更新失敗',
        err instanceof Error ? err.message : '無法更新教材狀態。',
        '來源：PATCH /api/textbooks/:id/status'
      );
    }
  };

  const handleSubmitRequest = async (payload: {
    bookId: string;
    location: string;
    timeSlot: string;
    message: string;
  }) => {
    const created = await api.createRequest(payload);
    setRequests((prev) => [created, ...prev]);
    setSuccessModal({ open: true, mode: 'reservation', request: created });
    showToast(`預約成功！單號 ${created.code}（已寫入 SQLite）`);
    return created;
  };

  const handleSendChatMessage = async (
    requestId: string,
    text: string,
    simulateFail: boolean
  ) => {
    const res = await api.sendChatMessage(requestId, text, simulateFail);
    setRequests((prev) => prev.map((r) => (r.id === requestId ? res.request : r)));
  };

  const handleCompleteTransaction = async (req: ContactRequest) => {
    try {
      const res = await api.completeRequest(req.id);
      setRequests((prev) => prev.map((r) => (r.id === req.id ? res.request : r)));
      if (res.updatedBook) {
        const updatedBook = res.updatedBook;
        setTextbooks((prev) => prev.map((b) => (b.id === updatedBook.id ? updatedBook : b)));
        setSearchResults((prev) => prev.map((b) => (b.id === updatedBook.id ? updatedBook : b)));
      }
      setActiveChatRequestId(null);
      setSuccessModal({ open: true, mode: 'transaction', request: res.request });
      showToast(`交易完成！單號 ${req.code}（已寫入 SQLite）`);
    } catch (err) {
      openErrorModal(
        '交易完成更新失敗',
        err instanceof Error ? err.message : '無法更新交易狀態。',
        '來源：POST /api/requests/:id/complete'
      );
    }
  };

  const handleCancelRequest = async (requestId: string) => {
    try {
      await api.deleteRequest(requestId);
      setRequests((prev) => prev.filter((r) => r.id !== requestId));
      if (activeChatRequestId === requestId) setActiveChatRequestId(null);
      showToast('已從 SQLite 移除該筆預約紀錄');
    } catch (err) {
      openErrorModal(
        '移除失敗',
        err instanceof Error ? err.message : '無法移除這筆預約紀錄。',
        '來源：DELETE /api/requests/:id'
      );
    }
  };

  const handleSubmitReport = async (payload: {
    contextTitle: string;
    category: string;
    description: string;
  }) => {
    const created = await api.createReport(payload);
    setReports((prev) => [created, ...prev]);
    showToast('已送出錯誤回報（已寫入 SQLite）');
  };

  const handleSimulateOfflineError = () => {
    navigate('W2-E2-D');
    openErrorModal(
      '連線中斷或查詢逾時',
      '目前無法載入最新搜尋結果，您輸入的關鍵字與篩選條件已保留，請重試或回報問題。',
      '錯誤代碼：NET-TIMEOUT · 模擬伺服器連線異常',
      () => {
        setErrorModal((prev) => ({ ...prev, open: false }));
        void runSearch(filters);
      },
      '搜尋連線錯誤畫面'
    );
  };

  const renderScreen = () => {
    if (loading) {
      return (
        <main className="w-full max-w-[1280px] mx-auto px-8 py-20 flex flex-col items-center justify-center gap-3">
          <p className="text-body-md text-on-surface-secondary">
            正在從後端 Express + SQLite 載入資料...
          </p>
        </main>
      );
    }

    if (bootError) {
      return (
        <main className="w-full max-w-[1280px] mx-auto px-8 py-16">
          <section
            role="alert"
            className="max-w-xl mx-auto bg-error-container border border-error rounded-lg p-8 flex flex-col gap-4"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-error shrink-0 mt-0.5" aria-hidden="true" />
              <div className="flex flex-col gap-1">
                <h1 className="font-headline text-headline-md text-on-error-container">
                  無法連線至後端 API
                </h1>
                <p className="text-body-sm text-on-error-container">{bootError}</p>
              </div>
            </div>
            <div>
              <button
                type="button"
                onClick={() => void loadBootstrap()}
                className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2 rounded-md bg-primary text-on-primary font-label text-label-md hover:opacity-90"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>重新連線</span>
              </button>
            </div>
          </section>
        </main>
      );
    }

    switch (screen) {
      case 'W0-D':
        return (
          <HomeScreen
            textbooks={textbooks}
            savedIds={savedIds}
            initialQuery={filters.query}
            onSearch={(query, category = '') =>
              void runSearch({ ...DEFAULT_FILTERS, query, category })
            }
            onSelectBook={handleSelectBook}
            onToggleSave={(id) => void handleToggleSave(id)}
            onOpenRelease={handleStartNewRelease}
            onSimulateError={handleSimulateOfflineError}
          />
        );
      case 'W1-D':
        return (
          <SearchResultsScreen
            filters={filters}
            sortBy={sortBy}
            viewMode={viewMode}
            results={sortedSearchResults}
            savedIds={savedIds}
            onBackHome={() => navigate('W0-D')}
            onUpdateFilters={(next) => void runSearch(next)}
            onChangeSort={setSortBy}
            onChangeViewMode={setViewMode}
            onClearFilters={handleClearFilters}
            onSelectBook={handleSelectBook}
            onToggleSave={(id) => void handleToggleSave(id)}
            onSimulateError={handleSimulateOfflineError}
          />
        );
      case 'W2-D':
        if (!selectedBook) {
          return (
            <EmptyResultsScreen
              query={filters.query}
              onSearch={(q) => void runSearch({ ...filters, query: q })}
              onClearFilters={handleClearFilters}
              onBackHome={() => navigate('W0-D')}
            />
          );
        }
        return (
          <TextbookDetailScreen
            book={selectedBook}
            relatedBooks={relatedBooks}
            isSaved={savedIds.includes(selectedBook.id)}
            onBackSearch={() => navigate('W1-D')}
            onToggleSave={(id) => void handleToggleSave(id)}
            onViewContact={() => navigate('W3-D')}
            onEditBook={handleEditBook}
            onSelectBook={handleSelectBook}
          />
        );
      case 'W2-E1-D':
        return (
          <EmptyResultsScreen
            query={filters.query || '資料結構'}
            onSearch={(nextQuery) => void runSearch({ ...filters, query: nextQuery })}
            onClearFilters={handleClearFilters}
            onBackHome={() => navigate('W0-D')}
          />
        );
      case 'W2-E2-D':
        return (
          <SearchErrorScreen
            filters={filters}
            onRetry={() => void runSearch(filters)}
            onBackHome={() => navigate('W0-D')}
          />
        );
      case 'W3-D':
        if (!selectedBook) return null;
        return (
          <ContactConfirmScreen
            book={selectedBook}
            onBackBook={() => navigate('W2-D')}
            onBackSearch={() => navigate('W1-D')}
            onSubmitRequest={handleSubmitRequest}
            onOpenChat={(req) => setActiveChatRequestId(req.id)}
            onCompleteTransaction={(req) => void handleCompleteTransaction(req)}
            onReportIssue={openReportModal}
            onTriggerError={(title, message, detail, onRetry) =>
              openErrorModal(
                title,
                message,
                detail,
                () => {
                  setErrorModal((prev) => ({ ...prev, open: false }));
                  onRetry();
                },
                `${title}：${selectedBook.title}`
              )
            }
            onOpenMine={() => navigate('MINE')}
          />
        );
      case 'W4-D':
        return (
          <ReleaseFormScreen
            editingBook={editingBook}
            onBackHome={() => {
              setEditingBook(null);
              navigate('W0-D');
            }}
            onSubmitBook={handleSubmitBook}
          />
        );
      case 'W5-D':
        if (!lastCreatedBook) return null;
        return (
          <ReleaseSuccessScreen
            book={lastCreatedBook}
            onBackHome={() => navigate('W0-D')}
            onReleaseAnother={handleStartNewRelease}
            onViewBook={() => {
              setSelectedBookId(lastCreatedBook.id);
              navigate('W2-D');
            }}
            onOpenMine={() => navigate('MINE')}
          />
        );
      case 'SAVED':
        return (
          <SavedScreen
            savedBooks={savedBooks}
            onSelectBook={handleSelectBook}
            onRemoveSaved={(id) => void handleToggleSave(id)}
            onBrowseAll={() => void runSearch(DEFAULT_FILTERS)}
          />
        );
      case 'MINE':
        return (
          <MyActivityScreen
            ownedBooks={ownedBooks}
            requests={requests}
            reports={reports}
            onStartRelease={handleStartNewRelease}
            onSelectBook={handleSelectBook}
            onEditBook={handleEditBook}
            onDeleteBook={(id) => void handleDeleteBook(id)}
            onChangeStatus={(id, status) => void handleChangeStatus(id, status)}
            onOpenChat={(req) => setActiveChatRequestId(req.id)}
            onCompleteTransaction={(req) => void handleCompleteTransaction(req)}
            onReportIssue={openReportModal}
            onCancelRequest={(id) => void handleCancelRequest(id)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-page text-on-surface">
      <DesktopHeader
        currentScreen={screen}
        savedCount={savedIds.length}
        ownedCount={ownedBooks.length}
        requestCount={requests.length}
        onNavigate={navigate}
        onStartRelease={handleStartNewRelease}
      />

      <div className="flex-1">{renderScreen()}</div>

      <footer className="w-full border-t border-outline-subtle bg-surface mt-12">
        <div className="w-full max-w-[1280px] mx-auto px-8 py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-body-sm text-on-surface-secondary">
          <span>校園二手教科書查詢平台 · React (Vite) + Express (ESM) + SQLite</span>
          <nav aria-label="頁面快速切換" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {(
              [
                { id: 'W0-D', label: '首頁' },
                { id: 'W1-D', label: '瀏覽教材' },
                { id: 'W2-E1-D', label: '查無結果' },
                { id: 'W2-E2-D', label: '離線錯誤' },
                { id: 'SAVED', label: '我的收藏' },
                { id: 'MINE', label: '我的釋出與預約' },
              ] as { id: ScreenId; label: string }[]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`whitespace-nowrap hover:text-primary hover:underline underline-offset-4 ${
                  screen === item.id ? 'text-primary font-medium' : 'text-on-surface-secondary'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setLogsModalOpen(true)}
              className="whitespace-nowrap text-primary font-medium hover:underline underline-offset-4"
            >
              SQLite 與 API 紀錄
            </button>
            <button
              type="button"
              onClick={() => openReportModal('平台整體操作回報')}
              className="whitespace-nowrap text-error hover:underline underline-offset-4"
            >
              回報問題
            </button>
          </nav>
        </div>
      </footer>

      <ErrorModal
        open={errorModal.open}
        title={errorModal.title}
        message={errorModal.message}
        detail={errorModal.detail}
        onRetry={errorModal.onRetry}
        onReport={() => openReportModal(errorModal.reportContext || '系統錯誤回報')}
        onClose={() => setErrorModal((prev) => ({ ...prev, open: false }))}
      />

      <ReportIssueModal
        open={reportModal.open}
        contextTitle={reportModal.contextTitle}
        onSubmitReport={handleSubmitReport}
        onClose={() => setReportModal((prev) => ({ ...prev, open: false }))}
      />

      <PickupChatModal
        request={activeChatRequest}
        onClose={() => setActiveChatRequestId(null)}
        onSendMessage={handleSendChatMessage}
        onCompleteTransaction={(req) => void handleCompleteTransaction(req)}
        onReportIssue={openReportModal}
        onSimulateSendError={(message, code, onRetry) =>
          openErrorModal(
            '訊息傳送失敗',
            message,
            `錯誤代碼：${code} · 來源 POST /api/requests/:id/messages`,
            () => {
              setErrorModal((prev) => ({ ...prev, open: false }));
              onRetry();
            },
            '預約模擬對話：訊息傳送失敗'
          )
        }
      />

      <TransactionSuccessModal
        open={successModal.open}
        mode={successModal.mode}
        request={successModal.request}
        onOpenChat={() => {
          const reqId = successModal.request?.id;
          setSuccessModal((prev) => ({ ...prev, open: false }));
          if (reqId) setActiveChatRequestId(reqId);
        }}
        onOpenMine={() => {
          setSuccessModal((prev) => ({ ...prev, open: false }));
          navigate('MINE');
        }}
        onClose={() => setSuccessModal((prev) => ({ ...prev, open: false }))}
      />

      <ServerLogsModal open={logsModalOpen} onClose={handleCloseLogs} />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 bg-on-surface text-white px-5 py-3 rounded-md text-body-sm shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
