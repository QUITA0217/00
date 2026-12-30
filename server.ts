import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const DB_FILE = path.resolve(DATA_DIR, 'campus_textbooks.sqlite');

type ReleaseStatus = 'available' | 'reserved' | 'released';
type NoteLevel = '無劃記' | '少量鉛筆' | '部分螢光筆' | '筆記完整';
type CoverTone = 'blue' | 'slate' | 'emerald' | 'amber';
type RequestStatus = 'pending' | 'completed';

interface Textbook {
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

interface ChatMessage {
  id: string;
  sender: 'me' | 'seller' | 'system';
  text: string;
  time: string;
}

interface ContactRequest {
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

interface IssueReport {
  id: string;
  contextTitle: string;
  category: string;
  description: string;
  createdAt: string;
}

const VALID_STATUSES = new Set<ReleaseStatus>(['available', 'reserved', 'released']);
const VALID_NOTE_LEVELS = new Set<NoteLevel>(['無劃記', '少量鉛筆', '部分螢光筆', '筆記完整']);

const SEED_TEXTBOOKS: Textbook[] = [
  {
    id: 'ds-cpp-5e',
    title: '資料結構與演算法（C++ 語言版）',
    category: '資訊工程系｜專業科目',
    department: '資訊工程系',
    courseType: '專業科目',
    year: '2023',
    publisher: '全華圖書',
    pubInfo: '2023 年｜全華圖書',
    edition: '第 5 版',
    isbn: '978-986-503-821-4',
    instructor: '李志弘 教授',
    status: 'available',
    priceLabel: 'NT$ 280',
    noteLevel: '少量鉛筆',
    pickupSpot: '圖書館一樓大廳',
    condition: '八成新，書頁完整無缺頁；前幾章有少量鉛筆重點劃記，書角保存良好。',
    coverImage: '/src/assets/images/book_data_structures_cpp_1798631310933.jpg',
    coverCaption: '示意封面圖（實際交接時可現場核對書況）',
    coverTone: 'blue',
    contactPreference: '偏向透過校內平台站內預約，於圖書館一樓大廳白天時段面交確認書況。',
    createdAt: '2026-12-28',
    isUserOwned: false,
  },
  {
    id: 'calc-multi-9e',
    title: '微積分：單變數與多變數解析',
    category: '應用數學系｜必修科目',
    department: '應用數學系',
    courseType: '必修科目',
    year: '2022',
    publisher: '歐亞書局',
    pubInfo: '2022 年｜歐亞書局',
    edition: '第 9 版',
    isbn: '978-986-749-112-8',
    instructor: '林志明 教授',
    status: 'available',
    priceLabel: '免費轉贈',
    noteLevel: '無劃記',
    pickupSpot: '教學大樓川堂',
    condition: '九成新，書脊微有折痕；書內幾乎無劃記，附原始習題索引頁。',
    coverImage: '/src/assets/images/book_calculus_edition_1798631311508.jpg',
    coverCaption: '示意封面圖（實際交接時可現場核對書況）',
    coverTone: 'slate',
    contactPreference: '偏向於工作日午休時段在教學大樓川堂或圖書館大廳交接。',
    createdAt: '2026-12-26',
    isUserOwned: false,
  },
  {
    id: 'db-systems-2e',
    title: '資料庫系統理論與實務',
    category: '資訊管理系｜專業科目',
    department: '資訊管理系',
    courseType: '專業科目',
    year: '2024',
    publisher: '碁峰資訊',
    pubInfo: '2024 年｜碁峰資訊',
    edition: '第 2 版',
    isbn: '978-626-324-518-2',
    instructor: '陳怡君 副教授',
    status: 'reserved',
    priceLabel: 'NT$ 350',
    noteLevel: '部分螢光筆',
    pickupSpot: '資訊大樓一樓中庭',
    condition: '七成五新，第 3 至第 6 章 SQL 範例有螢光筆標註與便利貼備註。',
    coverImage: '/src/assets/images/book_database_systems_1798631311598.jpg',
    coverCaption: '示意封面圖（實際交接時可現場核對書況）',
    coverTone: 'slate',
    contactPreference: '目前有同學預約保留中；歡迎先行收藏，若釋出將依序聯繫。',
    createdAt: '2026-12-24',
    isUserOwned: false,
  },
  {
    id: 'econ-intro-3e',
    title: '經濟學導論（生活與公共政策）',
    category: '通識教育中心｜普通通識課',
    department: '通識教育中心',
    courseType: '普通通識課',
    year: '2023',
    publisher: '雙葉書廊',
    pubInfo: '2023 年｜雙葉書廊',
    edition: '第 3 版',
    isbn: '978-986-549-203-7',
    instructor: '許雅婷 助理教授',
    status: 'available',
    priceLabel: 'NT$ 200',
    noteLevel: '無劃記',
    pickupSpot: '學生活動中心交誼廳',
    condition: '九成新，內頁乾淨平整無折角，無原子筆或螢光筆痕跡。',
    coverImage: '/src/assets/images/book_economics_policy_1798631667500.jpg',
    coverCaption: '示意封面圖（實際交接時可現場核對書況）',
    coverTone: 'blue',
    contactPreference: '偏向透過站內預約，並於白天時段在學生活動中心公共區域交接。',
    createdAt: '2026-12-22',
    isUserOwned: false,
  },
  {
    id: 'linear-algebra-6e',
    title: '線性代數及其工程應用',
    category: '應用數學系｜必修科目',
    department: '應用數學系',
    courseType: '必修科目',
    year: '2021',
    publisher: '滄海書局',
    pubInfo: '2021 年｜滄海書局',
    edition: '第 6 版',
    isbn: '978-986-991-045-3',
    instructor: '張家豪 教授',
    status: 'released',
    priceLabel: '面議',
    noteLevel: '筆記完整',
    pickupSpot: '圖書館一樓大廳',
    condition: '七成新，書角略有磨損，矩陣運算與特徵值章節附有完整演算筆記。',
    coverImage: '/src/assets/images/book_linear_algebra_1798631669100.jpg',
    coverCaption: '示意封面圖（實際交接時可現場核對書況）',
    coverTone: 'slate',
    contactPreference: '目前狀態為已釋出，保留書目資料供課程版本比對參考。',
    createdAt: '2026-12-18',
    isUserOwned: false,
  },
  {
    id: 'comp-org-5e',
    title: '計算機組織與硬體軟介面設計',
    category: '資訊工程系｜專業科目',
    department: '資訊工程系',
    courseType: '專業科目',
    year: '2022',
    publisher: '東華書局',
    pubInfo: '2022 年｜東華書局',
    edition: '第 5 版',
    isbn: '978-957-483-990-2',
    instructor: '王建文 教授',
    status: 'available',
    priceLabel: 'NT$ 320',
    noteLevel: '少量鉛筆',
    pickupSpot: '資訊大樓一樓中庭',
    condition: '八成新，書況良好，僅管線化架構章節有少量淡色鉛筆重點。',
    coverImage: '/src/assets/images/book_computer_org_1798631669512.jpg',
    coverCaption: '示意封面圖（實際交接時可現場核對書況）',
    coverTone: 'blue',
    contactPreference: '偏向於平日下課時間在資訊大樓一樓中庭面交。',
    createdAt: '2026-12-15',
    isUserOwned: false,
  },
];

function initDatabase(): DatabaseSync {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const db = new DatabaseSync(DB_FILE);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA journal_mode = WAL;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS textbooks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      department TEXT NOT NULL,
      course_type TEXT NOT NULL,
      year TEXT NOT NULL,
      publisher TEXT NOT NULL,
      pub_info TEXT NOT NULL,
      edition TEXT NOT NULL,
      isbn TEXT DEFAULT '',
      instructor TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'available',
      price_label TEXT NOT NULL,
      note_level TEXT NOT NULL,
      pickup_spot TEXT NOT NULL,
      condition_text TEXT NOT NULL,
      cover_image TEXT DEFAULT '',
      cover_caption TEXT DEFAULT '',
      cover_tone TEXT NOT NULL DEFAULT 'blue',
      contact_preference TEXT NOT NULL,
      created_at TEXT NOT NULL,
      is_user_owned INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS saved_books (
      book_id TEXT PRIMARY KEY,
      created_at TEXT NOT NULL,
      FOREIGN KEY (book_id) REFERENCES textbooks(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS contact_requests (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      book_id TEXT NOT NULL,
      book_title TEXT NOT NULL,
      book_pub_info TEXT NOT NULL,
      price_label TEXT NOT NULL,
      location TEXT NOT NULL,
      time_slot TEXT NOT NULL,
      message TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      completed_at TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS chat_messages (
      id TEXT PRIMARY KEY,
      request_id TEXT NOT NULL,
      sender TEXT NOT NULL,
      text TEXT NOT NULL,
      time TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (request_id) REFERENCES contact_requests(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS issue_reports (
      id TEXT PRIMARY KEY,
      context_title TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM textbooks').get() as { cnt: number };
  if (countRow.cnt === 0) {
    const insertBook = db.prepare(`
      INSERT INTO textbooks (
        id, title, category, department, course_type, year, publisher, pub_info, edition,
        isbn, instructor, status, price_label, note_level, pickup_spot, condition_text,
        cover_image, cover_caption, cover_tone, contact_preference, created_at, is_user_owned
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const b of SEED_TEXTBOOKS) {
      insertBook.run(
        b.id,
        b.title,
        b.category,
        b.department,
        b.courseType,
        b.year,
        b.publisher,
        b.pubInfo,
        b.edition,
        b.isbn || '',
        b.instructor || '',
        b.status,
        b.priceLabel,
        b.noteLevel,
        b.pickupSpot,
        b.condition,
        b.coverImage || '',
        b.coverCaption || '',
        b.coverTone,
        b.contactPreference,
        b.createdAt,
        b.isUserOwned ? 1 : 0
      );
    }

    db.prepare('INSERT OR IGNORE INTO saved_books (book_id, created_at) VALUES (?, ?)').run(
      'ds-cpp-5e',
      new Date().toISOString().slice(0, 10)
    );

    db.prepare(`
      INSERT INTO contact_requests (
        id, code, book_id, book_title, book_pub_info, price_label,
        location, time_slot, message, created_at, status, completed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'req-demo-2048',
      'RS-2048',
      'ds-cpp-5e',
      '資料結構與演算法（C++ 語言版）',
      '2023 年｜全華圖書｜第 5 版',
      'NT$ 280',
      '圖書館一樓大廳',
      '平日午休（12:00–13:30）',
      '請問這週三中午方便在圖書館一樓入口旁核對書況嗎？',
      '2026-12-29',
      'pending',
      ''
    );

    const insertMsg = db.prepare(`
      INSERT INTO chat_messages (id, request_id, sender, text, time, sort_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertMsg.run(
      'sys-1',
      'req-demo-2048',
      'system',
      '已建立預約 RS-2048，預計於「圖書館一樓大廳」・平日午休（12:00–13:30）進行交接。',
      '10:15',
      1
    );
    insertMsg.run(
      'me-1',
      'req-demo-2048',
      'me',
      '請問這週三中午方便在圖書館一樓入口旁核對書況嗎？',
      '10:15',
      2
    );
    insertMsg.run(
      'seller-1',
      'req-demo-2048',
      'seller',
      '您好，可以喔！我 12:15 會帶著這本課本過去，到時候可以直接檢查內頁劃記狀況。',
      '10:18',
      3
    );
  }

  return db;
}

function mapTextbookRow(row: Record<string, unknown>): Textbook {
  return {
    id: String(row.id),
    title: String(row.title),
    category: String(row.category),
    department: String(row.department),
    courseType: String(row.course_type),
    year: String(row.year),
    publisher: String(row.publisher),
    pubInfo: String(row.pub_info),
    edition: String(row.edition),
    isbn: row.isbn ? String(row.isbn) : '',
    instructor: row.instructor ? String(row.instructor) : '',
    status: String(row.status) as ReleaseStatus,
    priceLabel: String(row.price_label),
    noteLevel: String(row.note_level) as NoteLevel,
    pickupSpot: String(row.pickup_spot),
    condition: String(row.condition_text),
    coverImage: row.cover_image ? String(row.cover_image) : undefined,
    coverCaption: row.cover_caption ? String(row.cover_caption) : undefined,
    coverTone: String(row.cover_tone) as CoverTone,
    contactPreference: String(row.contact_preference),
    createdAt: String(row.created_at),
    isUserOwned: Number(row.is_user_owned) === 1,
  };
}

function loadRequestsWithMessages(db: DatabaseSync): ContactRequest[] {
  const reqRows = db
    .prepare('SELECT * FROM contact_requests ORDER BY created_at DESC, rowid DESC')
    .all() as Array<Record<string, unknown>>;

  const msgStmt = db.prepare(
    'SELECT id, sender, text, time FROM chat_messages WHERE request_id = ? ORDER BY sort_order ASC, rowid ASC'
  );

  return reqRows.map((row) => ({
    id: String(row.id),
    code: String(row.code),
    bookId: String(row.book_id),
    bookTitle: String(row.book_title),
    bookPubInfo: String(row.book_pub_info),
    priceLabel: String(row.price_label),
    location: String(row.location),
    timeSlot: String(row.time_slot),
    message: String(row.message || ''),
    createdAt: String(row.created_at),
    status: String(row.status) as RequestStatus,
    completedAt: row.completed_at ? String(row.completed_at) : undefined,
    messages: (msgStmt.all(String(row.id)) as Array<Record<string, unknown>>).map((m) => ({
      id: String(m.id),
      sender: String(m.sender) as ChatMessage['sender'],
      text: String(m.text),
      time: String(m.time),
    })),
  }));
}

function loadReports(db: DatabaseSync): IssueReport[] {
  const rows = db
    .prepare('SELECT id, context_title, category, description, created_at FROM issue_reports ORDER BY created_at DESC, rowid DESC')
    .all() as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    contextTitle: String(r.context_title),
    category: String(r.category),
    description: String(r.description),
    createdAt: String(r.created_at),
  }));
}

function loadSavedIds(db: DatabaseSync): string[] {
  const rows = db
    .prepare('SELECT book_id FROM saved_books ORDER BY created_at DESC, rowid DESC')
    .all() as Array<{ book_id: string }>;
  return rows.map((r) => String(r.book_id));
}

function sanitizeString(value: unknown, maxLen = 400): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeCoverImage(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/src/assets/')) return trimmed;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)) {
    return trimmed.length <= 2_500_000 ? trimmed : '';
  }
  try {
    const url = new URL(trimmed);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.toString();
  } catch {
    return '';
  }
  return '';
}

function extractYear(pubInfo: string): string {
  const match = pubInfo.match(/\b(19|20)\d{2}\b/);
  return match ? match[0] : '2024';
}

function splitCategory(category: string): { department: string; courseType: string } {
  const parts = category.split('｜');
  return {
    department: parts[0]?.trim() || category,
    courseType: parts[1]?.trim() || '專業科目',
  };
}

function isJunkText(raw: string): boolean {
  const compact = raw.replace(/\s+/g, '');
  if (!compact) return true;
  // Pure symbols / punctuation
  if (!/[\p{L}\p{N}]/u.test(compact)) return true;
  // Repeated single/dual characters (e.g. "aaaa", "1111", "書書書", "哈哈哈")
  if (compact.length >= 3 && /(.)\1{2,}/u.test(compact)) {
    const uniqueCount = new Set(Array.from(compact)).size;
    if (uniqueCount <= 2) return true;
  }
  const lower = compact.toLowerCase();
  // Common keyboard smash / sequential patterns
  const smashPatterns = [
    'asdf',
    'fdsa',
    'qwer',
    'rewq',
    'zxcv',
    'vcxz',
    'hjkl',
    'jkl;',
    'uiop',
    'poiu',
    'dfgh',
    'fghj',
    'ghjk',
    '1234',
    '4321',
    '5678',
    '8765',
    'abcd',
    'dcba',
  ];
  if (smashPatterns.some((p) => lower.includes(p))) return true;
  // Long ASCII consonant-only gibberish (e.g. "bcdfgh", "xzwqp")
  if (/^[a-z]+$/i.test(lower) && lower.length >= 4 && !/[aeiouy]/i.test(lower)) return true;
  return false;
}

function validateTextbookPayload(body: Record<string, unknown>) {
  const title = sanitizeString(body.title, 120);
  const category = sanitizeString(body.category, 80) || '資訊工程系｜專業科目';
  const pubInfo = sanitizeString(body.pubInfo, 120);
  const edition = sanitizeString(body.edition, 60);
  const priceLabel = sanitizeString(body.priceLabel, 40);
  const condition = sanitizeString(body.condition, 500);
  const isbn = sanitizeString(body.isbn, 40);
  const instructor = sanitizeString(body.instructor, 60);
  const pickupSpot = sanitizeString(body.pickupSpot, 80) || '圖書館一樓大廳';
  const statusRaw = sanitizeString(body.status, 20) as ReleaseStatus;
  const noteLevelRaw = sanitizeString(body.noteLevel, 20) as NoteLevel;

  const status: ReleaseStatus = VALID_STATUSES.has(statusRaw) ? statusRaw : 'available';
  const noteLevel: NoteLevel = VALID_NOTE_LEVELS.has(noteLevelRaw) ? noteLevelRaw : '少量鉛筆';
  const coverImage = sanitizeCoverImage(body.coverImage);
  const coverCaption = sanitizeString(body.coverCaption, 120);

  const maxYear = new Date().getFullYear() + 1;
  const errors: Record<string, string> = {};

  if (!title) {
    errors.title = '後端驗證失敗：請填寫詳細書名。';
  } else if (title.length < 2 || /^\d+$/.test(title.replace(/\s+/g, '')) || isJunkText(title)) {
    errors.title = '後端驗證失敗：請輸入正確的書名（不可為純數字、過短或亂碼）。';
  }

  if (!pubInfo) {
    errors.pubInfo = '後端驗證失敗：請填寫出版年份或出版社。';
  } else {
    const yearMatch = pubInfo.match(/\b(\d{4})\b/);
    const yearNum = yearMatch ? Number(yearMatch[1]) : 0;
    const publisherPart = pubInfo.replace(/\d{4}\s*年?/g, '').replace(/[｜|,，\-/.\s]+/g, '');
    if (!yearMatch || yearNum < 1950 || yearNum > maxYear) {
      errors.pubInfo = `後端驗證失敗：請包含有效出版年份（1950–${maxYear}），例如：2024 年｜全華圖書。`;
    } else if (publisherPart.length < 2 || isJunkText(publisherPart)) {
      errors.pubInfo = '後端驗證失敗：請填寫正確的出版社名稱（例如：2024 年｜全華圖書）。';
    }
  }

  if (!edition) {
    errors.edition = '後端驗證失敗：請填寫版本或版次。';
  } else if (
    edition.length < 2 ||
    isJunkText(edition) ||
    !(/(版|印|冊|卷|上|下|修訂|精裝|平裝|ed|edition|vol|\d+\s*e\b)/i.test(edition))
  ) {
    errors.edition = '後端驗證失敗：版次格式不正確（請輸入如「第 5 版」或「5e」）。';
  }

  if (!priceLabel) {
    errors.priceLabel = '後端驗證失敗：請填寫價格或轉贈方式。';
  } else {
    const isFreeKeyword = /^(免費轉贈|免費|轉贈|贈送|面議|交換)$/.test(priceLabel);
    const numMatch = priceLabel.match(/^(?:NT\$|NTD|\$)?\s*(\d{1,5})\s*元?$/i);
    if (!isFreeKeyword) {
      if (!numMatch) {
        errors.priceLabel = '後端驗證失敗：請填寫「免費轉贈／面議」或有效金額（例如：NT$ 250）。';
      } else {
        const amount = Number(numMatch[1]);
        if (amount < 0 || amount > 10000) {
          errors.priceLabel = '後端驗證失敗：金額需介於 0 至 10,000 元之間。';
        }
      }
    }
  }

  if (isbn) {
    const cleanedIsbn = isbn.replace(/[-\s]/g, '');
    if (!/^(?:\d{9}[\dXx]|\d{13})$/.test(cleanedIsbn)) {
      errors.isbn = '後端驗證失敗：ISBN 格式不正確（應為 10 碼或 13 碼數字，如 978-986-503-821-4）。';
    }
  }

  if (instructor) {
    if (
      instructor.length < 2 ||
      /^\d+$/.test(instructor.replace(/\s+/g, '')) ||
      isJunkText(instructor)
    ) {
      errors.instructor = '後端驗證失敗：請輸入正確的教師姓名（不可為純數字或亂碼）。';
    }
  }

  if (!condition) {
    errors.condition = '後端驗證失敗：請簡述書況與筆記程度。';
  } else if (
    condition.length < 6 ||
    /^\d+$/.test(condition.replace(/\s+/g, '')) ||
    isJunkText(condition)
  ) {
    errors.condition = '後端驗證失敗：書況說明至少需 6 個字且不可為亂碼或重複字元。';
  }

  return {
    errors,
    data: {
      title,
      category,
      pubInfo,
      edition,
      priceLabel,
      condition,
      isbn,
      instructor,
      status,
      noteLevel,
      pickupSpot,
      coverImage,
      coverCaption,
    },
  };
}

function nowTime(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

async function createApp() {
  const db = initDatabase();
  const app = express();

  app.use(express.json({ limit: '5mb' }));

  const apiLogs: Array<{
    id: number;
    time: string;
    method: string;
    url: string;
    status: number;
    durationMs: number;
  }> = [];
  let logSeq = 1;

  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();
    res.on('finish', () => {
      const ms = Date.now() - start;
      console.log(`[SQLite API] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${ms}ms)`);
      if (req.originalUrl !== '/api/logs') {
        apiLogs.unshift({
          id: logSeq++,
          time: new Date().toTimeString().slice(0, 8),
          method: req.method,
          url: req.originalUrl,
          status: res.statusCode,
          durationMs: ms,
        });
        if (apiLogs.length > 50) apiLogs.length = 50;
      }
    });
    next();
  });

  app.get('/api/logs', (_req: Request, res: Response) => {
    res.json({ logs: apiLogs });
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    const books = db.prepare('SELECT COUNT(*) AS cnt FROM textbooks').get() as { cnt: number };
    const saved = db.prepare('SELECT COUNT(*) AS cnt FROM saved_books').get() as { cnt: number };
    const reqs = db.prepare('SELECT COUNT(*) AS cnt FROM contact_requests').get() as { cnt: number };
    const rpts = db.prepare('SELECT COUNT(*) AS cnt FROM issue_reports').get() as { cnt: number };
    res.json({
      ok: true,
      engine: 'SQLite (node:sqlite)',
      databaseFile: DB_FILE,
      counts: {
        textbooks: books.cnt,
        saved: saved.cnt,
        requests: reqs.cnt,
        reports: rpts.cnt,
      },
    });
  });

  app.get('/api/bootstrap', (_req: Request, res: Response) => {
    const bookRows = db
      .prepare('SELECT * FROM textbooks ORDER BY created_at DESC, rowid DESC')
      .all() as Array<Record<string, unknown>>;

    res.json({
      textbooks: bookRows.map(mapTextbookRow),
      savedIds: loadSavedIds(db),
      requests: loadRequestsWithMessages(db),
      reports: loadReports(db),
    });
  });

  app.get('/api/textbooks', (req: Request, res: Response) => {
    const q = sanitizeString(req.query.q, 100).toLowerCase();
    const category = sanitizeString(req.query.category, 80);
    const year = sanitizeString(req.query.year, 10);
    const status = sanitizeString(req.query.status, 20);
    const noteLevel = sanitizeString(req.query.noteLevel, 20);

    const conditions: string[] = [];
    const params: string[] = [];

    if (category) {
      conditions.push('category = ?');
      params.push(category);
    }
    if (year) {
      conditions.push('year = ?');
      params.push(year);
    }
    if (status && status !== 'all') {
      conditions.push('status = ?');
      params.push(status);
    }
    if (noteLevel && noteLevel !== 'all') {
      conditions.push('note_level = ?');
      params.push(noteLevel);
    }
    if (q) {
      conditions.push(
        '(LOWER(title) LIKE ? OR LOWER(category) LIKE ? OR LOWER(publisher) LIKE ? OR LOWER(pub_info) LIKE ? OR LOWER(edition) LIKE ? OR LOWER(isbn) LIKE ? OR LOWER(instructor) LIKE ? OR LOWER(condition_text) LIKE ? OR LOWER(pickup_spot) LIKE ?)'
      );
      const like = `%${q}%`;
      for (let i = 0; i < 9; i += 1) params.push(like);
    }

    const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = db
      .prepare(`SELECT * FROM textbooks ${whereSql} ORDER BY created_at DESC, rowid DESC`)
      .all(...params) as Array<Record<string, unknown>>;

    const textbooks = rows.map(mapTextbookRow);
    res.json({ textbooks, total: textbooks.length });
  });

  app.post('/api/textbooks', (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const { errors, data } = validateTextbookPayload(body);

    if (Object.keys(errors).length > 0) {
      res.status(400).json({
        error: 'SQLite 後端驗證未通過：請修正標記欄位後再送出（已保留原本填寫的內容）。',
        fields: errors,
      });
      return;
    }

    const id = `user-${Date.now()}`;
    const { department, courseType } = splitCategory(data.category);
    const pubParts = data.pubInfo.split('｜');
    const publisher = pubParts[1]?.trim() || data.pubInfo;
    const createdAt = new Date().toISOString().slice(0, 10);
    const coverCaption =
      data.coverCaption ||
      (data.coverImage.startsWith('data:')
        ? '使用者上傳之封面圖（已寫入 SQLite）'
        : '示意封面圖（實際交接時可現場核對書況）');
    const contactPreference = `偏向透過校內平台站內預約，並於白天時段在「${data.pickupSpot}」面交確認書況。`;

    db.prepare(`
      INSERT INTO textbooks (
        id, title, category, department, course_type, year, publisher, pub_info, edition,
        isbn, instructor, status, price_label, note_level, pickup_spot, condition_text,
        cover_image, cover_caption, cover_tone, contact_preference, created_at, is_user_owned
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      data.title,
      data.category,
      department,
      courseType,
      extractYear(data.pubInfo),
      publisher,
      data.pubInfo,
      data.edition,
      data.isbn,
      data.instructor,
      data.status,
      data.priceLabel,
      data.noteLevel,
      data.pickupSpot,
      data.condition,
      data.coverImage,
      coverCaption,
      'blue',
      contactPreference,
      createdAt,
      1
    );

    const row = db.prepare('SELECT * FROM textbooks WHERE id = ?').get(id) as Record<string, unknown>;
    res.status(201).json(mapTextbookRow(row));
  });

  app.put('/api/textbooks/:id', (req: Request, res: Response) => {
    const id = sanitizeString(req.params.id, 80);
    const existing = db.prepare('SELECT * FROM textbooks WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined;
    if (!existing) {
      res.status(404).json({ error: '找不到指定的教材資料。' });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const { errors, data } = validateTextbookPayload(body);

    if (Object.keys(errors).length > 0) {
      res.status(400).json({
        error: 'SQLite 後端驗證未通過：請修正標記欄位後再送出（已保留原本填寫的內容）。',
        fields: errors,
      });
      return;
    }

    const { department, courseType } = splitCategory(data.category);
    const pubParts = data.pubInfo.split('｜');
    const publisher = pubParts[1]?.trim() || data.pubInfo;
    const coverImage = data.coverImage || String(existing.cover_image || '');
    const coverCaption = data.coverCaption || String(existing.cover_caption || '');
    const contactPreference = `偏向透過校內平台站內預約，並於白天時段在「${data.pickupSpot}」面交確認書況。`;

    db.prepare(`
      UPDATE textbooks SET
        title = ?, category = ?, department = ?, course_type = ?, year = ?, publisher = ?,
        pub_info = ?, edition = ?, isbn = ?, instructor = ?, status = ?, price_label = ?,
        note_level = ?, pickup_spot = ?, condition_text = ?, cover_image = ?, cover_caption = ?,
        contact_preference = ?
      WHERE id = ?
    `).run(
      data.title,
      data.category,
      department,
      courseType,
      extractYear(data.pubInfo),
      publisher,
      data.pubInfo,
      data.edition,
      data.isbn,
      data.instructor,
      data.status,
      data.priceLabel,
      data.noteLevel,
      data.pickupSpot,
      data.condition,
      coverImage,
      coverCaption,
      contactPreference,
      id
    );

    const row = db.prepare('SELECT * FROM textbooks WHERE id = ?').get(id) as Record<string, unknown>;
    res.json(mapTextbookRow(row));
  });

  app.patch('/api/textbooks/:id/status', (req: Request, res: Response) => {
    const id = sanitizeString(req.params.id, 80);
    const existing = db.prepare('SELECT id FROM textbooks WHERE id = ?').get(id);
    if (!existing) {
      res.status(404).json({ error: '找不到指定的教材資料。' });
      return;
    }
    const statusRaw = sanitizeString(req.body?.status, 20) as ReleaseStatus;
    if (!VALID_STATUSES.has(statusRaw)) {
      res.status(400).json({ error: '無效的釋出狀態值。' });
      return;
    }
    db.prepare('UPDATE textbooks SET status = ? WHERE id = ?').run(statusRaw, id);
    const row = db.prepare('SELECT * FROM textbooks WHERE id = ?').get(id) as Record<string, unknown>;
    res.json(mapTextbookRow(row));
  });

  app.delete('/api/textbooks/:id', (req: Request, res: Response) => {
    const id = sanitizeString(req.params.id, 80);
    const info = db.prepare('DELETE FROM textbooks WHERE id = ?').run(id);
    if (info.changes === 0) {
      res.status(404).json({ error: '找不到指定的教材資料。' });
      return;
    }
    res.json({ ok: true, id });
  });

  app.post('/api/saved/toggle', (req: Request, res: Response) => {
    const bookId = sanitizeString(req.body?.bookId, 80);
    const book = db.prepare('SELECT id FROM textbooks WHERE id = ?').get(bookId);
    if (!bookId || !book) {
      res.status(400).json({ error: '無效的教材編號。' });
      return;
    }
    const existing = db.prepare('SELECT book_id FROM saved_books WHERE book_id = ?').get(bookId);
    if (existing) {
      db.prepare('DELETE FROM saved_books WHERE book_id = ?').run(bookId);
    } else {
      db.prepare('INSERT INTO saved_books (book_id, created_at) VALUES (?, ?)').run(
        bookId,
        new Date().toISOString().slice(0, 10)
      );
    }
    res.json({ savedIds: loadSavedIds(db), saved: !existing });
  });

  app.get('/api/requests', (_req: Request, res: Response) => {
    res.json({ requests: loadRequestsWithMessages(db) });
  });

  app.post('/api/requests', (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const bookId = sanitizeString(body.bookId, 80);
    const location = sanitizeString(body.location, 80);
    const timeSlot = sanitizeString(body.timeSlot, 80);
    const message = sanitizeString(body.message, 400);

    const bookRow = db.prepare('SELECT * FROM textbooks WHERE id = ?').get(bookId) as
      | Record<string, unknown>
      | undefined;
    if (!bookRow) {
      res.status(404).json({ error: '找不到要預約的教材。' });
      return;
    }
    if (!location || !timeSlot) {
      res.status(400).json({ error: '後端驗證失敗：請選擇面交地點與時段。' });
      return;
    }
    if (message && isJunkText(message)) {
      res.status(400).json({ error: '後端驗證失敗：備註內容不可為亂碼或重複字元。' });
      return;
    }

    const reqId = `req-${Date.now()}`;
    const code = `RS-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const createdAt = new Date().toISOString().slice(0, 10);
    const time = nowTime();
    const bookTitle = String(bookRow.title);
    const bookPubInfo = `${String(bookRow.pub_info)}｜${String(bookRow.edition)}`;
    const priceLabel = String(bookRow.price_label);

    db.prepare(`
      INSERT INTO contact_requests (
        id, code, book_id, book_title, book_pub_info, price_label,
        location, time_slot, message, created_at, status, completed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      reqId,
      code,
      bookId,
      bookTitle,
      bookPubInfo,
      priceLabel,
      location,
      timeSlot,
      message,
      createdAt,
      'pending',
      ''
    );

    const insertMsg = db.prepare(`
      INSERT INTO chat_messages (id, request_id, sender, text, time, sort_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    let order = 1;
    insertMsg.run(
      `sys-${Date.now()}`,
      reqId,
      'system',
      `已建立預約 ${code}，預計於「${location}」・${timeSlot} 進行校內交接。`,
      time,
      order++
    );
    if (message) {
      insertMsg.run(`me-${Date.now() + 1}`, reqId, 'me', message, time, order++);
    }
    insertMsg.run(
      `seller-${Date.now() + 2}`,
      reqId,
      'seller',
      `您好！收到「${bookTitle}」的預約請求，我們確認一下 ${location}（${timeSlot}）見喔！`,
      time,
      order++
    );

    const created = loadRequestsWithMessages(db).find((r) => r.id === reqId);
    res.status(201).json(created);
  });

  app.post('/api/requests/:id/messages', (req: Request, res: Response) => {
    const id = sanitizeString(req.params.id, 80);
    const reqRow = db.prepare('SELECT * FROM contact_requests WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined;
    if (!reqRow) {
      res.status(404).json({ error: '找不到指定的預約紀錄。' });
      return;
    }

    const text = sanitizeString(req.body?.text, 500);
    if (!text) {
      res.status(400).json({ error: '後端驗證失敗：請輸入訊息內容。' });
      return;
    }
    if (isJunkText(text)) {
      res.status(400).json({ error: '後端驗證失敗：請輸入有意義的對話內容，不可為亂碼或重複字元。' });
      return;
    }
    if (req.body?.simulateFail === true) {
      res.status(503).json({
        error: '訊息傳送失敗：伺服器暫時無法回應（錯誤代碼 CHAT-503）。',
        code: 'CHAT-503',
      });
      return;
    }

    const maxOrderRow = db
      .prepare('SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM chat_messages WHERE request_id = ?')
      .get(id) as { max_order: number };
    const nextOrder = Number(maxOrderRow.max_order) + 1;
    const time = nowTime();

    const insertMsg = db.prepare(`
      INSERT INTO chat_messages (id, request_id, sender, text, time, sort_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertMsg.run(`msg-${Date.now()}`, id, 'me', text, time, nextOrder);

    const replyText =
      text.includes('謝謝') || text.includes('收到')
        ? '不客氣！到時候在入口旁見，我會帶著這本課本。'
        : `沒問題！我已記下「${text.slice(0, 24)}${text.length > 24 ? '…' : ''}」，建議我們在 ${String(reqRow.location)}（${String(reqRow.time_slot)}）核對書況並完成交接。`;
    insertMsg.run(`msg-${Date.now() + 1}`, id, 'seller', replyText, time, nextOrder + 1);

    const updated = loadRequestsWithMessages(db).find((r) => r.id === id);
    res.status(201).json({ request: updated });
  });

  app.post('/api/requests/:id/complete', (req: Request, res: Response) => {
    const id = sanitizeString(req.params.id, 80);
    const reqRow = db.prepare('SELECT * FROM contact_requests WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined;
    if (!reqRow) {
      res.status(404).json({ error: '找不到指定的預約紀錄。' });
      return;
    }

    const completedAt = new Date().toISOString().slice(0, 10);
    db.prepare('UPDATE contact_requests SET status = ?, completed_at = ? WHERE id = ?').run(
      'completed',
      completedAt,
      id
    );

    const maxOrderRow = db
      .prepare('SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM chat_messages WHERE request_id = ?')
      .get(id) as { max_order: number };
    db.prepare(`
      INSERT INTO chat_messages (id, request_id, sender, text, time, sort_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      `sys-done-${Date.now()}`,
      id,
      'system',
      `已確認完成面交交易（${completedAt}），書目狀態同步更新為「已釋出」。`,
      nowTime(),
      Number(maxOrderRow.max_order) + 1
    );

    const bookId = String(reqRow.book_id);
    db.prepare('UPDATE textbooks SET status = ? WHERE id = ?').run('released', bookId);
    const updatedBookRow = db.prepare('SELECT * FROM textbooks WHERE id = ?').get(bookId) as
      | Record<string, unknown>
      | undefined;

    const updatedReq = loadRequestsWithMessages(db).find((r) => r.id === id);
    res.json({
      request: updatedReq,
      updatedBook: updatedBookRow ? mapTextbookRow(updatedBookRow) : null,
    });
  });

  app.delete('/api/requests/:id', (req: Request, res: Response) => {
    const id = sanitizeString(req.params.id, 80);
    const info = db.prepare('DELETE FROM contact_requests WHERE id = ?').run(id);
    if (info.changes === 0) {
      res.status(404).json({ error: '找不到指定的預約紀錄。' });
      return;
    }
    res.json({ ok: true, id });
  });

  app.get('/api/reports', (_req: Request, res: Response) => {
    res.json({ reports: loadReports(db) });
  });

  app.post('/api/reports', (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const contextTitle = sanitizeString(body.contextTitle, 120) || '平台一般問題';
    const category = sanitizeString(body.category, 60) || '其他問題建議';
    const description = sanitizeString(body.description, 800);

    if (!description) {
      res.status(400).json({ error: '後端驗證失敗：請填寫問題說明。' });
      return;
    }
    if (description.length < 5 || isJunkText(description)) {
      res.status(400).json({ error: '後端驗證失敗：問題說明至少需 5 個字且不可為亂碼或重複字元。' });
      return;
    }

    const id = `rpt-${Date.now()}`;
    const createdAt = new Date().toISOString().slice(0, 10);
    db.prepare(`
      INSERT INTO issue_reports (id, context_title, category, description, created_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, contextTitle, category, description, createdAt);

    res.status(201).json({ id, contextTitle, category, description, createdAt });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (isProd) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get(/^(?!\/api).*/, (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`[SQLite SERVER] 校園二手教科書前後端已啟動: http://localhost:${port}`);
    console.log(`[SQLite SERVER] SQLite 資料庫檔案: ${DB_FILE}`);
  });
}

createApp().catch((err) => {
  console.error('[SQLite SERVER] 啟動失敗:', err);
  process.exit(1);
});
