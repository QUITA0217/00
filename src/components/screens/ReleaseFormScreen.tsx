import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, Image as ImageIcon } from 'lucide-react';
import {
  CATEGORY_OPTIONS,
  NOTE_LEVEL_OPTIONS,
  PICKUP_SPOTS,
  SAMPLE_COVERS,
} from '../../data/textbooks';
import { NoteLevel, ReleaseStatus, Textbook } from '../../types/textbook';

import { ApiError } from '../../api/client';

interface ReleaseFormScreenProps {
  editingBook: Textbook | null;
  onBackHome: () => void;
  onSubmitBook: (payload: Record<string, unknown>, editId?: string) => Promise<void>;
}

interface FormErrors {
  banner?: string;
  title?: string;
  pubInfo?: string;
  edition?: string;
  priceLabel?: string;
  isbn?: string;
  instructor?: string;
  condition?: string;
}

export const ReleaseFormScreen: React.FC<ReleaseFormScreenProps> = ({
  editingBook,
  onBackHome,
  onSubmitBook,
}) => {
  const [category, setCategory] = useState<string>(
    editingBook?.category || CATEGORY_OPTIONS[0]
  );
  const [title, setTitle] = useState(editingBook?.title || '');
  const [pubInfo, setPubInfo] = useState(editingBook?.pubInfo || '');
  const [edition, setEdition] = useState(editingBook?.edition || '');
  const [isbn, setIsbn] = useState(editingBook?.isbn || '');
  const [instructor, setInstructor] = useState(editingBook?.instructor || '');
  const [priceLabel, setPriceLabel] = useState(editingBook?.priceLabel || '免費轉贈');
  const [noteLevel, setNoteLevel] = useState<NoteLevel>(editingBook?.noteLevel || '少量鉛筆');
  const [pickupSpot, setPickupSpot] = useState<string>(
    editingBook?.pickupSpot || PICKUP_SPOTS[0]
  );
  const [condition, setCondition] = useState(editingBook?.condition || '');
  const [status, setStatus] = useState<ReleaseStatus>(editingBook?.status || 'available');
  const [coverPreview, setCoverPreview] = useState<string | undefined>(
    editingBook?.coverImage || SAMPLE_COVERS[0].url
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingBook) {
      setCategory(editingBook.category);
      setTitle(editingBook.title);
      setPubInfo(editingBook.pubInfo);
      setEdition(editingBook.edition);
      setIsbn(editingBook.isbn || '');
      setInstructor(editingBook.instructor || '');
      setPriceLabel(editingBook.priceLabel);
      setNoteLevel(editingBook.noteLevel);
      setPickupSpot(editingBook.pickupSpot);
      setCondition(editingBook.condition);
      setStatus(editingBook.status);
      setCoverPreview(editingBook.coverImage);
    }
  }, [editingBook]);

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCoverPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});

    const payload = {
      title: title.trim(),
      category,
      pubInfo: pubInfo.trim(),
      edition: edition.trim(),
      isbn: isbn.trim(),
      instructor: instructor.trim(),
      status,
      priceLabel: priceLabel.trim(),
      noteLevel,
      pickupSpot,
      condition: condition.trim(),
      coverImage: coverPreview,
      coverCaption: coverPreview?.startsWith('data:')
        ? '使用者上傳之封面圖（已寫入後端資料檔）'
        : '示意封面圖（實際交接時可現場核對書況）',
    };

    try {
      await onSubmitBook(payload, editingBook?.id);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors({
          banner: err.message,
          ...(err.fields || {}),
        });
      } else {
        setErrors({ banner: '無法連線至後端伺服器，請確認服務是否啟動。' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="w-full max-w-[1280px] mx-auto px-8 py-10 flex flex-col gap-8">
      <div className="flex items-center gap-4 border-b border-outline-subtle pb-6">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-md bg-surface text-on-surface border border-outline font-label text-label-md whitespace-nowrap shrink-0 hover:bg-page transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>返回首頁</span>
        </button>
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">
            {editingBook ? '編輯教材資訊' : '釋出教材'}
          </h1>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Main Form Fields */}
        <section className="lg:col-span-8 bg-surface border border-outline-subtle rounded-lg p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2 flex flex-col gap-3">
            <p className="text-body-sm text-on-surface-secondary">
              請填寫教材辨識資訊，標示 <span className="text-error">*</span> 為必填欄位。送出後會直接呼叫後端 <code className="text-on-surface bg-page px-1.5 py-0.5 rounded">POST /api/textbooks</code> 進行驗證並寫入 SQLite 資料庫。
            </p>
            {errors.banner && (
              <div
                role="alert"
                className="rounded-md bg-error-container border border-error px-4 py-3 flex items-start gap-2 text-body-sm text-on-error-container"
              >
                <AlertCircle className="w-5 h-5 text-error shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errors.banner}</span>
              </div>
            )}
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              科目／課程類型 <span className="text-error">*</span>
            </span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-md bg-surface border border-outline text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              詳細書名 <span className="text-error">*</span>
            </span>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder="例如：資料結構與演算法（C++ 語言版）"
              aria-invalid={Boolean(errors.title)}
              className={`w-full min-h-[44px] px-4 py-2 rounded-md text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 ${
                errors.title
                  ? 'bg-error-container border border-error focus:border-error focus:ring-error'
                  : 'bg-surface border border-outline focus:border-primary focus:ring-primary'
              }`}
            />
            {errors.title && (
              <span role="alert" className="inline-flex items-center gap-1 text-body-sm text-error">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{errors.title}</span>
              </span>
            )}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              出版年份／出版社 <span className="text-error">*</span>
            </span>
            <input
              type="text"
              value={pubInfo}
              onChange={(e) => {
                setPubInfo(e.target.value);
                if (errors.pubInfo) setErrors((prev) => ({ ...prev, pubInfo: undefined }));
              }}
              placeholder="例如：2024 年｜全華圖書"
              aria-invalid={Boolean(errors.pubInfo)}
              className={`w-full min-h-[44px] px-4 py-2 rounded-md text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 ${
                errors.pubInfo
                  ? 'bg-error-container border border-error focus:border-error focus:ring-error'
                  : 'bg-surface border border-outline focus:border-primary focus:ring-primary'
              }`}
            />
            {errors.pubInfo && (
              <span role="alert" className="inline-flex items-center gap-1 text-body-sm text-error">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{errors.pubInfo}</span>
              </span>
            )}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              版本／版次 <span className="text-error">*</span>
            </span>
            <input
              type="text"
              value={edition}
              onChange={(e) => {
                setEdition(e.target.value);
                if (errors.edition) setErrors((prev) => ({ ...prev, edition: undefined }));
              }}
              placeholder="例如：第 5 版"
              aria-invalid={Boolean(errors.edition)}
              className={`w-full min-h-[44px] px-4 py-2 rounded-md text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 ${
                errors.edition
                  ? 'bg-error-container border border-error focus:border-error focus:ring-error'
                  : 'bg-surface border border-outline focus:border-primary focus:ring-primary'
              }`}
            />
            {errors.edition && (
              <span role="alert" className="inline-flex items-center gap-1 text-body-sm text-error">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{errors.edition}</span>
              </span>
            )}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              價格／轉贈方式 <span className="text-error">*</span>
            </span>
            <input
              type="text"
              value={priceLabel}
              onChange={(e) => {
                setPriceLabel(e.target.value);
                if (errors.priceLabel) setErrors((prev) => ({ ...prev, priceLabel: undefined }));
              }}
              placeholder="例如：免費轉贈、NT$ 250、面議"
              className={`w-full min-h-[44px] px-4 py-2 rounded-md text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 ${
                errors.priceLabel
                  ? 'bg-error-container border border-error focus:border-error focus:ring-error'
                  : 'bg-surface border border-outline focus:border-primary focus:ring-primary'
              }`}
            />
            {errors.priceLabel && (
              <span role="alert" className="inline-flex items-center gap-1 text-body-sm text-error">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{errors.priceLabel}</span>
              </span>
            )}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">ISBN（選填）</span>
            <input
              type="text"
              value={isbn}
              onChange={(e) => {
                setIsbn(e.target.value);
                if (errors.isbn) setErrors((prev) => ({ ...prev, isbn: undefined }));
              }}
              placeholder="例如：978-986-503-821-4"
              aria-invalid={Boolean(errors.isbn)}
              className={`w-full min-h-[44px] px-4 py-2 rounded-md text-body-md text-on-surface placeholder:text-outline tabular-nums focus:outline-none focus:ring-2 ${
                errors.isbn
                  ? 'bg-error-container border border-error focus:border-error focus:ring-error'
                  : 'bg-surface border border-outline focus:border-primary focus:ring-primary'
              }`}
            />
            {errors.isbn && (
              <span role="alert" className="inline-flex items-center gap-1 text-body-sm text-error">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{errors.isbn}</span>
              </span>
            )}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">劃記與筆記程度</span>
            <select
              value={noteLevel}
              onChange={(e) => setNoteLevel(e.target.value as NoteLevel)}
              className="w-full min-h-[44px] px-3 py-2 rounded-md bg-surface border border-outline text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {NOTE_LEVEL_OPTIONS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">建議校內面交地點</span>
            <select
              value={pickupSpot}
              onChange={(e) => setPickupSpot(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-md bg-surface border border-outline text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {PICKUP_SPOTS.map((spot) => (
                <option key={spot} value={spot}>
                  {spot}
                </option>
              ))}
            </select>
          </label>

          <label className="md:col-span-2 flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">任課老師（選填）</span>
            <input
              type="text"
              value={instructor}
              onChange={(e) => {
                setInstructor(e.target.value);
                if (errors.instructor) setErrors((prev) => ({ ...prev, instructor: undefined }));
              }}
              placeholder="選填，僅專業科目需要補充時填寫"
              aria-invalid={Boolean(errors.instructor)}
              className={`w-full min-h-[44px] px-4 py-2 rounded-md text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 ${
                errors.instructor
                  ? 'bg-error-container border border-error focus:border-error focus:ring-error'
                  : 'bg-surface border border-outline focus:border-primary focus:ring-primary'
              }`}
            />
            {errors.instructor && (
              <span role="alert" className="inline-flex items-center gap-1 text-body-sm text-error">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{errors.instructor}</span>
              </span>
            )}
          </label>

          <label className="md:col-span-2 flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              書況摘要與補充說明 <span className="text-error">*</span>
            </span>
            <textarea
              rows={3}
              value={condition}
              onChange={(e) => {
                setCondition(e.target.value);
                if (errors.condition) setErrors((prev) => ({ ...prev, condition: undefined }));
              }}
              placeholder="例如：八成新，書頁完整無缺頁；前幾章有少量鉛筆重點劃記。"
              aria-invalid={Boolean(errors.condition)}
              className={`w-full px-4 py-3 rounded-md text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 ${
                errors.condition
                  ? 'bg-error-container border border-error focus:border-error focus:ring-error'
                  : 'bg-surface border border-outline focus:border-primary focus:ring-primary'
              }`}
            />
            {errors.condition && (
              <span role="alert" className="inline-flex items-center gap-1 text-body-sm text-error">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{errors.condition}</span>
              </span>
            )}
          </label>

          <fieldset className="md:col-span-2 flex flex-col gap-2">
            <legend className="font-label text-label-md text-on-surface">
              釋出狀態 <span className="text-error">*</span>
            </legend>
            <div className="grid grid-cols-3 gap-4 max-w-md">
              {(
                [
                  { value: 'available', label: '可釋出' },
                  { value: 'reserved', label: '保留中' },
                  { value: 'released', label: '已釋出' },
                ] as const
              ).map((opt) => (
                <label
                  key={opt.value}
                  className={`min-h-[44px] px-4 py-2 rounded-md border flex items-center justify-center gap-2 text-body-sm text-on-surface cursor-pointer transition-colors ${
                    status === opt.value
                      ? 'bg-page border-primary font-medium'
                      : 'bg-surface border-outline hover:bg-page'
                  }`}
                >
                  <input
                    type="radio"
                    name="release_status"
                    value={opt.value}
                    checked={status === opt.value}
                    onChange={() => setStatus(opt.value)}
                    className="text-primary focus:ring-primary"
                  />
                  <span className="whitespace-nowrap">{opt.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="md:col-span-2 pt-4 border-t border-outline-subtle flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center min-h-[46px] px-8 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg whitespace-nowrap hover:opacity-90 disabled:opacity-60 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {submitting ? '傳送中...' : editingBook ? '儲存修改' : '預覽並發布'}
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center justify-center min-h-[46px] px-6 py-2.5 rounded-md bg-surface text-on-surface border border-outline font-label text-label-lg whitespace-nowrap hover:bg-page transition-colors"
            >
              取消
            </button>
          </div>
        </section>

        {/* Right Sidebar: Live Cover Picker & Upload */}
        <aside className="lg:col-span-4 bg-surface border border-outline-subtle rounded-lg p-6 flex flex-col gap-5">
          <h2 className="font-title text-title-md text-on-surface">封面示意圖</h2>

          <div className="rounded-md overflow-hidden border border-outline-subtle bg-static-badge h-72 flex items-center justify-center">
            {coverPreview ? (
              <img
                src={coverPreview}
                alt="已選擇之教材封面預覽"
                className="w-full h-full object-cover"
              />
            ) : (
              <ImageIcon className="w-10 h-10 text-outline" aria-hidden="true" />
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleCoverUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full min-h-[42px] px-4 py-2 rounded-md bg-surface border border-outline text-label-md text-on-surface hover:bg-page transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            從電腦上傳實物照片
          </button>

          <div className="flex flex-col gap-2 pt-3 border-t border-outline-subtle">
            <span className="text-body-sm text-on-surface-secondary">或挑選內建示意封面：</span>
            <div className="grid grid-cols-3 gap-2.5">
              {SAMPLE_COVERS.map((sample) => (
                <button
                  key={sample.url}
                  type="button"
                  onClick={() => setCoverPreview(sample.url)}
                  className={`rounded-md overflow-hidden border-2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                    coverPreview === sample.url ? 'border-primary' : 'border-transparent hover:border-outline-subtle'
                  }`}
                  aria-label={`選擇 ${sample.label} 示意封面`}
                >
                  <img
                    src={sample.url}
                    alt={sample.label}
                    className="w-full h-16 object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        </aside>
      </form>
    </main>
  );
};
