import React, { useEffect, useState } from 'react';
import { Database, RefreshCw, X } from 'lucide-react';

interface HealthData {
  ok: boolean;
  engine: string;
  databaseFile: string;
  counts: {
    textbooks: number;
    saved: number;
    requests: number;
    reports: number;
  };
}

interface ApiLogEntry {
  id: number;
  time: string;
  method: string;
  url: string;
  status: number;
  durationMs: number;
}

interface ServerLogsModalProps {
  open: boolean;
  onClose: () => void;
}

export const ServerLogsModal: React.FC<ServerLogsModalProps> = ({ open, onClose }) => {
  const [health, setHealth] = useState<HealthData | null>(null);
  const [logs, setLogs] = useState<ApiLogEntry[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    setLoading(true);
    try {
      const [hRes, lRes] = await Promise.all([
        fetch('/api/health').then((r) => r.json() as Promise<HealthData>),
        fetch('/api/logs').then((r) => r.json() as Promise<{ logs: ApiLogEntry[] }>),
      ]);
      setHealth(hRes);
      setLogs(Array.isArray(lRes.logs) ? lRes.logs : []);
    } catch {
      setHealth(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    void refresh();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const statusClass = (status: number) => {
    if (status >= 500) return 'text-error bg-error-container';
    if (status >= 400) return 'text-warning bg-warning-container';
    return 'text-success bg-success-container';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="server-logs-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[85vh] bg-surface border border-outline-subtle rounded-lg flex flex-col overflow-hidden shadow-xl"
      >
        <div className="px-6 py-4 border-b border-outline-subtle flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
            <h2 id="server-logs-title" className="font-title text-title-md text-on-surface">
              SQLite 資料庫與即時 API 請求紀錄
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void refresh()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-md bg-surface border border-outline text-body-sm text-on-surface hover:bg-page"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>重新整理</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="關閉視窗"
              className="p-1.5 rounded-md text-outline hover:text-on-surface hover:bg-page"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="p-6 flex flex-col gap-5 overflow-y-auto">
          {health ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-page border border-outline-subtle rounded-md p-3.5">
                <div className="text-body-sm text-on-surface-secondary">教材資料表</div>
                <div className="font-headline text-headline-md text-on-surface tabular-nums">
                  {health.counts.textbooks}
                </div>
              </div>
              <div className="bg-page border border-outline-subtle rounded-md p-3.5">
                <div className="text-body-sm text-on-surface-secondary">收藏紀錄</div>
                <div className="font-headline text-headline-md text-on-surface tabular-nums">
                  {health.counts.saved}
                </div>
              </div>
              <div className="bg-page border border-outline-subtle rounded-md p-3.5">
                <div className="text-body-sm text-on-surface-secondary">面交預約</div>
                <div className="font-headline text-headline-md text-on-surface tabular-nums">
                  {health.counts.requests}
                </div>
              </div>
              <div className="bg-page border border-outline-subtle rounded-md p-3.5">
                <div className="text-body-sm text-on-surface-secondary">錯誤回報</div>
                <div className="font-headline text-headline-md text-on-surface tabular-nums">
                  {health.counts.reports}
                </div>
              </div>
              <div className="col-span-2 sm:col-span-4 text-body-sm text-on-surface-secondary">
                資料庫引擎：<span className="text-on-surface font-medium">{health.engine}</span> · 檔案：
                <code className="bg-page px-1.5 py-0.5 rounded text-on-surface ml-1">
                  data/campus_textbooks.sqlite
                </code>
              </div>
            </div>
          ) : (
            <p className="text-body-sm text-error">無法讀取後端狀態。</p>
          )}

          <div className="flex flex-col gap-2">
            <h3 className="font-label text-label-md text-on-surface">最近 API 請求日誌（最新在最上方）</h3>
            <div className="border border-outline-subtle rounded-md overflow-hidden">
              <table className="w-full text-left border-collapse text-body-sm">
                <thead className="bg-page border-b border-outline-subtle text-on-surface-secondary">
                  <tr>
                    <th className="py-2.5 px-3 font-medium">時間</th>
                    <th className="py-2.5 px-3 font-medium">方法</th>
                    <th className="py-2.5 px-3 font-medium">路徑</th>
                    <th className="py-2.5 px-3 font-medium">狀態碼</th>
                    <th className="py-2.5 px-3 font-medium text-right">耗時</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-subtle">
                  {logs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-on-surface-secondary">
                        尚無 API 請求紀錄
                      </td>
                    </tr>
                  ) : (
                    logs.map((entry) => (
                      <tr key={entry.id} className="bg-surface">
                        <td className="py-2 px-3 tabular-nums text-on-surface-secondary whitespace-nowrap">
                          {entry.time}
                        </td>
                        <td className="py-2 px-3 font-medium text-primary whitespace-nowrap">
                          {entry.method}
                        </td>
                        <td className="py-2 px-3 text-on-surface font-mono text-[13px] break-all">
                          {entry.url}
                        </td>
                        <td className="py-2 px-3 whitespace-nowrap">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-sm font-medium tabular-nums ${statusClass(entry.status)}`}
                          >
                            {entry.status}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-right tabular-nums text-on-surface-secondary whitespace-nowrap">
                          {entry.durationMs} ms
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
