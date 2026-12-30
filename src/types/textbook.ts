export type ReleaseStatus = 'available' | 'reserved' | 'released';

export type NoteLevel = '無劃記' | '少量鉛筆' | '部分螢光筆' | '筆記完整';

export type SortOption = 'newest' | 'year_desc' | 'title_asc';

export type ViewMode = 'grid' | 'list';

export type ScreenId =
  | 'W0-D'
  | 'W1-D'
  | 'W2-D'
  | 'W2-E1-D'
  | 'W2-E2-D'
  | 'W3-D'
  | 'W4-D'
  | 'W5-D'
  | 'SAVED'
  | 'MINE';

export type CoverTone = 'blue' | 'slate' | 'emerald' | 'amber';

export interface Textbook {
  id: string;
  title: string;
  category: string;
  department: string;
  courseType: string;
  year: string;
  publisher: string;
  pubInfo: string;
  edition: string;
  isbn?: string;
  instructor?: string;
  status: ReleaseStatus;
  priceLabel: string;
  noteLevel: NoteLevel;
  pickupSpot: string;
  condition: string;
  coverImage?: string;
  coverCaption?: string;
  coverTone: CoverTone;
  contactPreference: string;
  createdAt: string;
  isUserOwned?: boolean;
}

export interface SearchFilters {
  query: string;
  category: string;
  year: string;
  status: ReleaseStatus | 'all';
  noteLevel: NoteLevel | 'all';
}

export type RequestStatus = 'pending' | 'completed';

export interface ChatMessage {
  id: string;
  sender: 'me' | 'seller' | 'system';
  text: string;
  time: string;
}

export interface IssueReport {
  id: string;
  contextTitle: string;
  category: string;
  description: string;
  createdAt: string;
}

export interface ContactRequest {
  id: string;
  code: string;
  bookId: string;
  bookTitle: string;
  bookPubInfo: string;
  priceLabel: string;
  location: string;
  timeSlot: string;
  message: string;
  createdAt: string;
  status: RequestStatus;
  completedAt?: string;
  messages: ChatMessage[];
}
