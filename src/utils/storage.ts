import type { BoardItem } from '../types/lostAndFound';
import { createSampleItems } from '../data/sampleItems';

const STORAGE_KEY = 'findback_board_items_v1';

export function loadBoardItems(): BoardItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createSampleItems();
      saveBoardItems(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const seeded = createSampleItems();
      saveBoardItems(seeded);
      return seeded;
    }
    return parsed as BoardItem[];
  } catch {
    return createSampleItems();
  }
}

export function saveBoardItems(items: BoardItem[]): { ok: boolean; error?: string } {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    return { ok: true };
  } catch (err) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.code === 22);
    return {
      ok: false,
      error: isQuota
        ? 'Browser storage is full. Try posting without a photo or archive older items.'
        : 'Could not save changes to browser storage.',
    };
  }
}

export function resetBoardToSamples(): BoardItem[] {
  const seeded = createSampleItems();
  saveBoardItems(seeded);
  return seeded;
}
