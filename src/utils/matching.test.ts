import { describe, expect, it } from 'vitest';
import { findPossibleMatches } from './matching';
import { containsContactInfo } from './timeFormat';
import type { BoardItem } from '../types/lostAndFound';

function makeItem(overrides: Partial<BoardItem>): BoardItem {
  return {
    id: 'id-1',
    title: 'Sample Item',
    status: 'lost',
    originalStatus: 'lost',
    category: 'bottles',
    location: 'Block B',
    occurredAt: '2026-12-05T08:00:00.000Z',
    createdAt: '2026-12-05T08:00:00.000Z',
    description: '',
    postedBy: 'Aarav S.',
    photoAlt: 'Sample',
    messages: [],
    ...overrides,
  };
}

describe('findPossibleMatches', () => {
  it('matches active Lost and Found items in same category sharing keywords', () => {
    const items: BoardItem[] = [
      makeItem({
        id: 'lost-bottle',
        status: 'lost',
        originalStatus: 'lost',
        category: 'bottles',
        title: 'Blue Milton Thermosteel Bottle',
        location: 'Basketball Court, Block B',
        description: '750ml blue insulated steel bottle',
      }),
      makeItem({
        id: 'found-bottle',
        status: 'found',
        originalStatus: 'found',
        category: 'bottles',
        title: 'Blue Milton Steel Water Bottle',
        location: 'Sports Bench, Block B',
        description: 'Matte blue insulated steel bottle found near court',
      }),
    ];

    const matches = findPossibleMatches(items);
    expect(matches).toHaveLength(1);
    expect(matches[0].lostItem.id).toBe('lost-bottle');
    expect(matches[0].foundItem.id).toBe('found-bottle');
    expect(matches[0].matchedKeywords).toEqual(
      expect.arrayContaining(['blue', 'milton', 'bottle'])
    );
    expect(matches[0].confidencePercent).toBeGreaterThanOrEqual(72);
    expect(matches[0].confidencePercent).toBeLessThanOrEqual(96);
  });

  it('ignores items already marked as returned', () => {
    const items: BoardItem[] = [
      makeItem({
        id: 'lost-bottle',
        status: 'returned',
        originalStatus: 'lost',
        category: 'bottles',
        title: 'Blue Milton Bottle',
      }),
      makeItem({
        id: 'found-bottle',
        status: 'found',
        originalStatus: 'found',
        category: 'bottles',
        title: 'Blue Milton Water Bottle',
      }),
    ];

    expect(findPossibleMatches(items)).toHaveLength(0);
  });

  it('does not match unrelated items in different categories', () => {
    const items: BoardItem[] = [
      makeItem({
        id: 'lost-calc',
        status: 'lost',
        originalStatus: 'lost',
        category: 'electronics',
        title: 'Casio Scientific Calculator',
        location: 'Maths Lab 2',
      }),
      makeItem({
        id: 'found-id',
        status: 'found',
        originalStatus: 'found',
        category: 'keys_ids',
        title: 'Oakridge School ID Card',
        location: 'Main Gate',
      }),
    ];

    expect(findPossibleMatches(items)).toHaveLength(0);
  });

  it('recognizes domain synonyms such as spectacles/glasses and calc/calculator', () => {
    const items: BoardItem[] = [
      makeItem({
        id: 'lost-calc',
        status: 'lost',
        originalStatus: 'lost',
        category: 'electronics',
        title: 'Casio Scientific Calc',
        description: 'Silver cover',
      }),
      makeItem({
        id: 'found-calc',
        status: 'found',
        originalStatus: 'found',
        category: 'electronics',
        title: 'Casio Calculator',
        description: 'Found near Maths Lab',
      }),
    ];

    const matches = findPossibleMatches(items);
    expect(matches).toHaveLength(1);
    expect(matches[0].matchedKeywords).toEqual(
      expect.arrayContaining(['casio', 'calculator'])
    );
  });
});

describe('containsContactInfo', () => {
  it('flags phone numbers and emails to help enforce privacy-safe messaging', () => {
    expect(containsContactInfo('Call me at 9876543210')).toBe(true);
    expect(containsContactInfo('Email me at student@school.edu.in')).toBe(true);
    expect(containsContactInfo('Meet at Main Gate desk at 4 PM')).toBe(false);
  });
});
