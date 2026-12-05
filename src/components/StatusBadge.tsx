import type { ItemStatus } from '../types/lostAndFound';

interface StatusBadgeProps {
  status: ItemStatus;
}

const BADGE_CONFIG: Record<
  ItemStatus,
  { label: string; classes: string }
> = {
  lost: {
    label: 'LOST',
    classes: 'bg-lost text-on-lost',
  },
  found: {
    label: 'FOUND',
    classes: 'bg-found text-on-found',
  },
  returned: {
    label: 'RETURNED',
    classes: 'bg-found-container text-on-found-container border border-found/25',
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const { label, classes } = BADGE_CONFIG[status];
  return (
    <span
      role="status"
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold leading-[14px] tracking-[0.4px] uppercase shrink-0 ${classes}`}
    >
      {label}
    </span>
  );
}
