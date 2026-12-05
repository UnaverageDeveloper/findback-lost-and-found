export type OriginalStatus = 'lost' | 'found';
export type ItemStatus = OriginalStatus | 'returned';

export type CategoryId =
  | 'bottles'
  | 'electronics'
  | 'keys_ids'
  | 'books_eyewear'
  | 'bags_other';

export type FilterTab = 'all' | 'lost' | 'found' | 'returned';
export type CategoryFilter = 'all' | CategoryId;

export type IllustrationKind =
  | 'milton_bottle'
  | 'casio_calc'
  | 'school_id'
  | 'keys'
  | 'glasses'
  | 'other';

export interface ItemMessage {
  id: string;
  senderAlias: string;
  text: string;
  verificationAnswer?: string;
  createdAt: string;
  role: 'owner_claim' | 'finder_tip' | 'poster_note';
}

export interface BoardItem {
  id: string;
  title: string;
  status: ItemStatus;
  originalStatus: OriginalStatus;
  category: CategoryId;
  location: string;
  occurredAt: string;
  createdAt: string;
  returnedAt?: string;
  description: string;
  verificationQuestion?: string;
  postedBy: string;
  photoUrl?: string;
  illustration?: IllustrationKind;
  photoAlt: string;
  messages: ItemMessage[];
}

export interface MatchSuggestion {
  id: string;
  lostItem: BoardItem;
  foundItem: BoardItem;
  matchedKeywords: string[];
  sameCategory: boolean;
  score: number;
  confidencePercent: number;
}

export interface LocationHotspot {
  id: string;
  label: string;
  count: number;
}
