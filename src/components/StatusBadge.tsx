import React from 'react';
import { STATUS_LABELS } from '../data/textbooks';
import { ReleaseStatus } from '../types/textbook';

interface StatusBadgeProps {
  status: ReleaseStatus;
}

const BADGE_CLASS: Record<ReleaseStatus, string> = {
  available: 'bg-static-badge text-on-static-badge',
  reserved: 'bg-warning-container text-on-warning-container',
  released: 'bg-page text-outline border border-outline-subtle',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  return (
    <span
      data-component-id="badge-status"
      data-component-type="badge"
      data-component-variant="status"
      className={`inline-flex items-center px-2 py-1 rounded-sm font-label text-label-md whitespace-nowrap shrink-0 cursor-default ${BADGE_CLASS[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
};
