import type { BoardItem, CategoryId } from '../types/lostAndFound';
import { Package } from 'lucide-react';

interface ItemThumbnailProps {
  item: Pick<BoardItem, 'photoUrl' | 'photoAlt' | 'illustration' | 'category' | 'title'>;
  size?: 'md' | 'sm';
}

function getFallbackIllustration(
  illustration: BoardItem['illustration'],
  category: CategoryId
) {
  if (illustration) return illustration;
  switch (category) {
    case 'bottles':
      return 'milton_bottle';
    case 'electronics':
      return 'casio_calc';
    case 'keys_ids':
      return 'school_id';
    case 'books_eyewear':
      return 'glasses';
    default:
      return 'other';
  }
}

export function ItemThumbnail({ item, size = 'md' }: ItemThumbnailProps) {
  const dimensionClass =
    size === 'sm' ? 'w-14 h-14 rounded-[10px]' : 'w-20 h-20 rounded-[12px]';

  if (item.photoUrl) {
    return (
      <div
        className={`${dimensionClass} shrink-0 overflow-hidden bg-surface-low border border-outline-variant/60`}
      >
        <img
          src={item.photoUrl}
          alt={item.photoAlt || item.title}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>
    );
  }

  const kind = getFallbackIllustration(item.illustration, item.category);

  return (
    <div
      role="img"
      aria-label={item.photoAlt || item.title}
      className={`${dimensionClass} shrink-0 overflow-hidden bg-surface-low border border-outline-variant/60 flex items-center justify-center`}
    >
      {kind === 'milton_bottle' && (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
          <rect width="80" height="80" fill="#EEF3F7" />
          <ellipse cx="40" cy="67" rx="14" ry="3.5" fill="#C9D6E2" />
          {/* Black screw cap & loop */}
          <path
            d="M35 13 C35 9, 45 9, 45 13"
            fill="none"
            stroke="#1A1C1E"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <rect x="31" y="13" width="18" height="8" rx="2.5" fill="#1E242B" />
          {/* Steel neck rim */}
          <rect x="30" y="21" width="20" height="4" rx="1" fill="#CBD5E1" />
          {/* Blue insulated body */}
          <path
            d="M27 28 C27 25.5, 30 24.5, 32 24.5 L48 24.5 C50 24.5, 53 25.5, 53 28 L53 62 C53 64.5, 51 66, 48 66 L32 66 C29 66, 27 64.5, 27 62 Z"
            fill="#1E4E8C"
          />
          {/* Subtle vertical sheen */}
          <rect x="31" y="28" width="4.5" height="33" rx="2.2" fill="#3B72B8" opacity="0.6" />
          {/* Minimalist brand band */}
          <rect x="33" y="45" width="14" height="2" rx="1" fill="#DBEAFE" opacity="0.85" />
          <rect x="35" y="49" width="10" height="1.5" rx="0.75" fill="#DBEAFE" opacity="0.6" />
        </svg>
      )}

      {kind === 'casio_calc' && (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
          <rect width="80" height="80" fill="#F2EFE8" />
          {/* Calculator body */}
          <rect x="21" y="10" width="38" height="60" rx="5" fill="#23272D" />
          <rect x="23" y="12" width="34" height="56" rx="4" fill="#2D323A" />
          {/* Solar strip */}
          <rect x="37" y="15" width="16" height="4" rx="1" fill="#4B3B2B" />
          {/* LCD screen */}
          <rect x="26" y="21" width="28" height="12" rx="2" fill="#C7D2C0" />
          <rect x="28" y="24" width="14" height="2" rx="0.8" fill="#364236" opacity="0.75" />
          <rect x="36" y="28" width="16" height="2.5" rx="0.8" fill="#1F2921" opacity="0.85" />
          {/* Metallic silver D-pad & function row */}
          <circle cx="40" cy="39" r="4" fill="#94A3B8" />
          <rect x="26" y="37" width="8" height="3.5" rx="1.2" fill="#64748B" />
          <rect x="46" y="37" width="8" height="3.5" rx="1.2" fill="#64748B" />
          {/* Key matrix */}
          <g fill="#E2E8F0">
            <rect x="26" y="46" width="5" height="4" rx="1" />
            <rect x="33" y="46" width="5" height="4" rx="1" />
            <rect x="40" y="46" width="5" height="4" rx="1" />
            <rect x="47" y="46" width="7" height="4" rx="1" fill="#00324B" />
            <rect x="26" y="52" width="5" height="4" rx="1" />
            <rect x="33" y="52" width="5" height="4" rx="1" />
            <rect x="40" y="52" width="5" height="4" rx="1" />
            <rect x="47" y="52" width="7" height="4" rx="1" fill="#C2410C" />
            <rect x="26" y="58" width="5" height="4" rx="1" />
            <rect x="33" y="58" width="5" height="4" rx="1" />
            <rect x="40" y="58" width="5" height="4" rx="1" />
            <rect x="47" y="58" width="7" height="4" rx="1" fill="#94A3B8" />
          </g>
        </svg>
      )}

      {kind === 'school_id' && (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
          <rect width="80" height="80" fill="#EDF2F7" />
          {/* Navy lanyard strap */}
          <path
            d="M31 4 L38 22 M49 4 L42 22"
            stroke="#00324B"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          {/* Metal clasp */}
          <rect x="36.5" y="19" width="7" height="6" rx="1.5" fill="#94A3B8" />
          {/* Clear sleeve & ID card */}
          <rect x="22" y="24" width="36" height="47" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          {/* School header stripe */}
          <rect x="23.5" y="25.5" width="33" height="8" rx="2.5" fill="#00324B" />
          <rect x="28" y="28.5" width="24" height="2" rx="1" fill="#E5F2FF" opacity="0.9" />
          {/* Generic silhouette avatar */}
          <rect x="32" y="36.5" width="16" height="17" rx="2.5" fill="#E2E8F0" />
          <circle cx="40" cy="42.5" r="3.5" fill="#64748B" />
          <path d="M34.5 52 C34.5 48.5, 45.5 48.5, 45.5 52" fill="#64748B" />
          {/* Abstract label bars (no PII) */}
          <rect x="28" y="57.5" width="24" height="2.5" rx="1.2" fill="#1A1C1E" opacity="0.7" />
          <rect x="32" y="62.5" width="16" height="2" rx="1" fill="#047857" opacity="0.85" />
        </svg>
      )}

      {kind === 'keys' && (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
          <rect width="80" height="80" fill="#F5EFE6" />
          <circle cx="36" cy="28" r="10" fill="none" stroke="#64748B" strokeWidth="3" />
          <path d="M40 36 L58 54 L54 58 L50 54 L47 57 L35 43" fill="#B45309" />
          <circle cx="32" cy="48" r="8" fill="#047857" />
        </svg>
      )}

      {kind === 'glasses' && (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
          <rect width="80" height="80" fill="#F3EFE4" />
          <rect x="14" y="34" width="22" height="15" rx="6" fill="none" stroke="#5C3D2E" strokeWidth="3" />
          <rect x="44" y="34" width="22" height="15" rx="6" fill="none" stroke="#5C3D2E" strokeWidth="3" />
          <path d="M36 40 C38 38, 42 38, 44 40" fill="none" stroke="#5C3D2E" strokeWidth="3" />
        </svg>
      )}

      {kind === 'other' && (
        <Package className="w-7 h-7 text-on-surface-variant" strokeWidth={1.75} aria-hidden="true" />
      )}
    </div>
  );
}
