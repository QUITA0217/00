import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { Textbook } from '../types/textbook';

interface BookCoverProps {
  book: Textbook;
  className?: string;
}

const TONE_CLASSES: Record<Textbook['coverTone'], { bg: string; accent: string; sub: string }> = {
  blue: {
    bg: 'bg-[#1E3A8A]',
    accent: 'border-white/25',
    sub: 'text-blue-100',
  },
  slate: {
    bg: 'bg-[#1E293B]',
    accent: 'border-white/20',
    sub: 'text-slate-300',
  },
  emerald: {
    bg: 'bg-[#14532D]',
    accent: 'border-white/20',
    sub: 'text-emerald-100',
  },
  amber: {
    bg: 'bg-[#78350F]',
    accent: 'border-white/20',
    sub: 'text-amber-100',
  },
};

export const BookCover: React.FC<BookCoverProps> = ({ book, className = 'w-full h-80' }) => {
  const [failed, setFailed] = useState(false);

  if (book.coverImage && !failed) {
    return (
      <img
        src={book.coverImage}
        alt={`${book.title} 教材示意封面`}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${className} rounded-md object-cover border border-outline-subtle bg-static-badge`}
      />
    );
  }

  const tone = TONE_CLASSES[book.coverTone] ?? TONE_CLASSES.blue;

  return (
    <div
      className={`${className} rounded-md border border-outline-subtle ${tone.bg} text-white p-6 flex flex-col justify-between select-none overflow-hidden relative`}
      role="img"
      aria-label={`${book.title} 示意封面`}
    >
      <div className={`border-b ${tone.accent} pb-3 flex items-center justify-between gap-2`}>
        <span className={`text-body-sm ${tone.sub} truncate`}>{book.department}</span>
        <BookOpen className="w-4 h-4 shrink-0 text-white/80" aria-hidden="true" />
      </div>

      <div className="flex flex-col gap-2 my-auto py-4">
        <p className="font-headline text-title-md leading-snug text-white text-balance">
          {book.title}
        </p>
        <p className={`text-body-sm ${tone.sub} tabular-nums`}>{book.edition}</p>
      </div>

      <div className={`border-t ${tone.accent} pt-3 flex items-center justify-between text-body-sm ${tone.sub}`}>
        <span className="truncate">{book.publisher || '校內教材'}</span>
        <span className="tabular-nums shrink-0">{book.year}</span>
      </div>
    </div>
  );
};
