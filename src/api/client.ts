import {
  ContactRequest,
  IssueReport,
  ReleaseStatus,
  Textbook,
} from '../types/textbook';

export class ApiError extends Error {
  status: number;
  fields?: Record<string, string>;
  code?: string;

  constructor(message: string, status: number, fields?: Record<string, string>, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
    this.code = code;
  }
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
    ...init,
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(
      typeof payload.error === 'string' ? payload.error : `請求失敗（HTTP ${res.status}）`,
      res.status,
      payload.fields && typeof payload.fields === 'object' ? payload.fields : undefined,
      typeof payload.code === 'string' ? payload.code : undefined
    );
  }
  return payload as T;
}

export interface BootstrapResponse {
  textbooks: Textbook[];
  savedIds: string[];
  requests: ContactRequest[];
  reports: IssueReport[];
}

export const api = {
  bootstrap: () => requestJson<BootstrapResponse>('/api/bootstrap'),

  searchTextbooks: (params: {
    q?: string;
    category?: string;
    year?: string;
    status?: string;
    noteLevel?: string;
  }) => {
    const qs = new URLSearchParams();
    if (params.q) qs.set('q', params.q);
    if (params.category) qs.set('category', params.category);
    if (params.year) qs.set('year', params.year);
    if (params.status && params.status !== 'all') qs.set('status', params.status);
    if (params.noteLevel && params.noteLevel !== 'all') qs.set('noteLevel', params.noteLevel);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return requestJson<{ textbooks: Textbook[]; total: number }>(`/api/textbooks${suffix}`);
  },

  createTextbook: (payload: Record<string, unknown>) =>
    requestJson<Textbook>('/api/textbooks', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateTextbook: (id: string, payload: Record<string, unknown>) =>
    requestJson<Textbook>(`/api/textbooks/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  updateTextbookStatus: (id: string, status: ReleaseStatus) =>
    requestJson<Textbook>(`/api/textbooks/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  deleteTextbook: (id: string) =>
    requestJson<{ ok: boolean; id: string }>(`/api/textbooks/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  toggleSaved: (bookId: string) =>
    requestJson<{ savedIds: string[]; saved: boolean }>('/api/saved/toggle', {
      method: 'POST',
      body: JSON.stringify({ bookId }),
    }),

  createRequest: (payload: {
    bookId: string;
    location: string;
    timeSlot: string;
    message: string;
  }) =>
    requestJson<ContactRequest>('/api/requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  sendChatMessage: (requestId: string, text: string, simulateFail = false) =>
    requestJson<{ request: ContactRequest }>(`/api/requests/${encodeURIComponent(requestId)}/messages`, {
      method: 'POST',
      body: JSON.stringify({ text, simulateFail }),
    }),

  completeRequest: (requestId: string) =>
    requestJson<{ request: ContactRequest; updatedBook: Textbook | null }>(
      `/api/requests/${encodeURIComponent(requestId)}/complete`,
      { method: 'POST' }
    ),

  deleteRequest: (requestId: string) =>
    requestJson<{ ok: boolean; id: string }>(`/api/requests/${encodeURIComponent(requestId)}`, {
      method: 'DELETE',
    }),

  createReport: (payload: { contextTitle: string; category: string; description: string }) =>
    requestJson<IssueReport>('/api/reports', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
