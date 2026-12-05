import type { BoardItem, LocationHotspot } from '../types/lostAndFound';

interface HotspotRule {
  id: string;
  label: string;
  keywords: string[];
}

const HOTSPOT_RULES: HotspotRule[] = [
  {
    id: 'main-gate',
    label: 'Main Gate',
    keywords: ['main gate', 'gate 1', 'reception'],
  },
  {
    id: 'cafeteria',
    label: 'Cafeteria',
    keywords: ['cafeteria', 'canteen', 'mess', 'tuck shop'],
  },
  {
    id: 'library',
    label: 'Library',
    keywords: ['library', 'reading room'],
  },
  {
    id: 'sports-ground',
    label: 'Sports Ground',
    keywords: ['sports', 'basketball', 'court', 'ground', 'cricket', 'field'],
  },
  {
    id: 'oak-park',
    label: 'Oak Park',
    keywords: ['oak park', 'central park', 'park bench', 'gate 2'],
  },
];

function resolveItemHotspot(location: string): { id: string; label: string } {
  const lower = location.toLowerCase();
  for (const rule of HOTSPOT_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      return { id: rule.id, label: rule.label };
    }
  }

  const primarySegment = location.split(',')[0]?.trim() || location.trim();
  const cleanLabel =
    primarySegment.length > 22
      ? `${primarySegment.slice(0, 20).trim()}…`
      : primarySegment;

  const slug = primarySegment
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  return {
    id: `custom-${slug || 'spot'}`,
    label: cleanLabel || 'Campus',
  };
}

/**
 * Derives concise location hotspot chips dynamically from active Lost & Found items.
 */
export function extractLocationHotspots(items: BoardItem[]): LocationHotspot[] {
  const activeItems = items.filter((item) => item.status !== 'returned');
  const buckets = new Map<string, LocationHotspot>();

  for (const item of activeItems) {
    if (!item.location.trim()) continue;
    const { id, label } = resolveItemHotspot(item.location);
    const existing = buckets.get(id);
    if (existing) {
      existing.count += 1;
    } else {
      buckets.set(id, { id, label, count: 1 });
    }
  }

  return Array.from(buckets.values()).sort((a, b) => b.count - a.count);
}

export function itemMatchesHotspot(
  item: BoardItem,
  hotspotId: string
): boolean {
  if (hotspotId === 'all') return true;
  return resolveItemHotspot(item.location).id === hotspotId;
}
