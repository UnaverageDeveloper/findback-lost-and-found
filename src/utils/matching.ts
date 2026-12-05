import type { BoardItem, MatchSuggestion } from '../types/lostAndFound';

const STOPWORDS = new Set([
  'a',
  'an',
  'and',
  'around',
  'at',
  'black',
  'by',
  'card',
  'desk',
  'find',
  'floor',
  'for',
  'found',
  'from',
  'gate',
  'had',
  'has',
  'have',
  'her',
  'his',
  'in',
  'inside',
  'is',
  'it',
  'item',
  'left',
  'lost',
  'mine',
  'my',
  'near',
  'of',
  'on',
  'or',
  'out',
  'outside',
  'please',
  'small',
  'the',
  'this',
  'to',
  'was',
  'with',
]);

const SYNONYMS: Record<string, string> = {
  thermosteel: 'bottle',
  flask: 'bottle',
  sipper: 'bottle',
  waterbottle: 'bottle',
  bottles: 'bottle',
  calc: 'calculator',
  calculators: 'calculator',
  scientific: 'calculator',
  classwiz: 'casio',
  key: 'keys',
  keychain: 'keys',
  keyring: 'keys',
  fob: 'tag',
  rfid: 'tag',
  spectacles: 'glasses',
  specs: 'glasses',
  eyewear: 'glasses',
  sunglasses: 'glasses',
  lanyard: 'strap',
  earbuds: 'airpods',
  pods: 'airpods',
  stainless: 'steel',
  navy: 'blue',
  cobalt: 'blue',
};

function tokenizeText(raw: string): string[] {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length >= 3);

  const result: string[] = [];
  for (const token of cleaned) {
    if (STOPWORDS.has(token)) continue;
    result.push(token);
    const mapped = SYNONYMS[token];
    if (mapped && mapped !== token) {
      result.push(mapped);
    }
  }
  return Array.from(new Set(result));
}

function getSearchableTokens(item: BoardItem): {
  coreTokens: Set<string>;
  locationTokens: Set<string>;
} {
  const coreTokens = new Set(tokenizeText(`${item.title} ${item.description}`));
  const locationTokens = new Set(tokenizeText(item.location));
  return { coreTokens, locationTokens };
}

/**
 * Automatically pairs active Lost and Found items using category alignment
 * and normalized keyword overlap across titles, descriptions, and landmarks.
 */
export function findPossibleMatches(items: BoardItem[]): MatchSuggestion[] {
  const lostItems = items.filter((item) => item.status === 'lost');
  const foundItems = items.filter((item) => item.status === 'found');

  if (lostItems.length === 0 || foundItems.length === 0) {
    return [];
  }

  const foundTokenCache = new Map<
    string,
    { coreTokens: Set<string>; locationTokens: Set<string> }
  >();
  for (const found of foundItems) {
    foundTokenCache.set(found.id, getSearchableTokens(found));
  }

  const suggestions: MatchSuggestion[] = [];

  for (const lost of lostItems) {
    const lostTokens = getSearchableTokens(lost);

    for (const found of foundItems) {
      const foundTokens = foundTokenCache.get(found.id)!;
      const sameCategory = lost.category === found.category;

      const sharedCore: string[] = [];
      for (const token of lostTokens.coreTokens) {
        if (foundTokens.coreTokens.has(token)) {
          sharedCore.push(token);
        }
      }

      let sharedLocationCount = 0;
      for (const loc of lostTokens.locationTokens) {
        if (foundTokens.locationTokens.has(loc)) {
          sharedLocationCount++;
        }
      }

      const qualifies =
        (sameCategory && sharedCore.length >= 2) ||
        (!sameCategory && sharedCore.length >= 3);

      if (!qualifies) continue;

      const score =
        sharedCore.length * 25 +
        (sameCategory ? 30 : 0) +
        sharedLocationCount * 10;

      const rawConfidence =
        58 +
        Math.min(5, sharedCore.length) * 5 +
        (sameCategory ? 8 : 0) +
        Math.min(2, sharedLocationCount) * 4;
      const confidencePercent = Math.min(96, Math.max(72, Math.round(rawConfidence)));

      suggestions.push({
        id: `${lost.id}__${found.id}`,
        lostItem: lost,
        foundItem: found,
        matchedKeywords: sharedCore.slice(0, 4),
        sameCategory,
        score,
        confidencePercent,
      });
    }
  }

  return suggestions.sort((a, b) => b.score - a.score);
}
