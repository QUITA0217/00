import { NoteLevel, ReleaseStatus, Textbook } from '../types/textbook';

export const HERO_IMAGE = '/src/assets/images/hero_campus_textbooks_1798631666972.jpg';
export const PICKUP_IMAGE = '/src/assets/images/campus_pickup_library_1798631669602.jpg';

export const CATEGORY_OPTIONS = [
  '資訊工程系｜專業科目',
  '資訊管理系｜專業科目',
  '應用數學系｜必修科目',
  '通識教育中心｜普通通識課',
] as const;

export const YEAR_OPTIONS = ['2024', '2023', '2022', '2021'] as const;

export const NOTE_LEVEL_OPTIONS: NoteLevel[] = [
  '無劃記',
  '少量鉛筆',
  '部分螢光筆',
  '筆記完整',
];

export const PICKUP_SPOTS = [
  '圖書館一樓大廳',
  '學生活動中心交誼廳',
  '資訊大樓一樓中庭',
  '教學大樓川堂',
] as const;

export const TIME_SLOTS = [
  '平日午休（12:00–13:30）',
  '平日下午（14:00–17:00）',
  '平日傍晚（17:00–18:30）',
  '另約校內白天時段',
] as const;

export const SAMPLE_COVERS = [
  {
    label: '資料結構藍',
    url: '/src/assets/images/book_data_structures_cpp_1798631310933.jpg',
  },
  {
    label: '微積分灰',
    url: '/src/assets/images/book_calculus_edition_1798631311508.jpg',
  },
  {
    label: '資料庫藍灰',
    url: '/src/assets/images/book_database_systems_1798631311598.jpg',
  },
  {
    label: '經濟學青灰',
    url: '/src/assets/images/book_economics_policy_1798631667500.jpg',
  },
  {
    label: '線性代數靛',
    url: '/src/assets/images/book_linear_algebra_1798631669100.jpg',
  },
  {
    label: '計組深灰',
    url: '/src/assets/images/book_computer_org_1798631669512.jpg',
  },
] as const;

export const STATUS_LABELS: Record<ReleaseStatus, string> = {
  available: '可釋出',
  reserved: '保留中',
  released: '已釋出',
};

export const INITIAL_TEXTBOOKS: Textbook[] = [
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
  },
];

export function extractYear(pubInfo: string): string {
  const match = pubInfo.match(/\b(19|20)\d{2}\b/);
  return match ? match[0] : '2024';
}

export function splitCategory(category: string): { department: string; courseType: string } {
  const parts = category.split('｜');
  return {
    department: parts[0]?.trim() || category,
    courseType: parts[1]?.trim() || '專業科目',
  };
}
