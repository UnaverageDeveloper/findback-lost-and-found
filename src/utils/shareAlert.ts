import type { BoardItem } from '../types/lostAndFound';
import { formatRelativeTime, formatShortDateTime } from './timeFormat';

function stripContactInfo(text: string): string {
  return text
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[private]')
    .replace(/(?:\+?\d[\d\s-]{8,}\d)/g, '[private]');
}

export function formatShareAlertText(
  item: BoardItem,
  boardUrl: string
): string {
  const statusTag = item.status === 'lost' ? 'LOST ALERT' : 'FOUND ITEM';
  const relative = formatRelativeTime(item.createdAt);
  const exact = formatShortDateTime(item.occurredAt);
  const whenLine = exact ? `${relative} (${exact})` : relative;

  const lines = [
    `*${statusTag} — Oakridge School & Colony (FindBack)*`,
    `*Item:* ${stripContactInfo(item.title)}`,
    `*Where:* ${stripContactInfo(item.location)}`,
    `*When:* ${whenLine}`,
  ];

  if (item.description.trim()) {
    lines.push(`*Details:* ${stripContactInfo(item.description.trim())}`);
  }

  lines.push(`Respond privately in-app (no phone/email needed): ${boardUrl}`);
  return lines.join('\n');
}

function fallbackCopyText(text: string): boolean {
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export async function shareOrCopyItemAlert(
  item: BoardItem
): Promise<'shared' | 'copied' | 'cancelled' | 'failed'> {
  const boardUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : '';
  const alertText = formatShareAlertText(item, boardUrl);

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: `FindBack: ${item.title}`,
        text: alertText,
        url: boardUrl || undefined,
      });
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'cancelled';
      }
      // Fall through to clipboard copy if Web Share is rejected (e.g. desktop / non-supported context)
    }
  }

  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function'
  ) {
    try {
      await navigator.clipboard.writeText(alertText);
      return 'copied';
    } catch {
      // Fall through to execCommand fallback
    }
  }

  return fallbackCopyText(alertText) ? 'copied' : 'failed';
}
