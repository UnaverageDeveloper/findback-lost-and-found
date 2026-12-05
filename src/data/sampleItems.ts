import type { BoardItem, CategoryId } from '../types/lostAndFound';
import waterBottleImg from '../assets/items/item_water_bottle.jpg';
import houseKeysImg from '../assets/items/item_house_keys.jpg';
import glassesCaseImg from '../assets/items/item_glasses_case.jpg';

export interface DemoPhotoPreset {
  id: string;
  label: string;
  src: string;
  alt: string;
}

export const DEMO_PHOTO_PRESETS: DemoPhotoPreset[] = [
  {
    id: 'preset-bottle',
    label: 'Water Bottle',
    src: waterBottleImg,
    alt: 'Blue insulated stainless steel water bottle on a wooden bench',
  },
  {
    id: 'preset-keys',
    label: 'House Keys',
    src: houseKeysImg,
    alt: 'Brass house keys and green gate fob on a woven terracotta strap',
  },
  {
    id: 'preset-glasses',
    label: 'Glasses Case',
    src: glassesCaseImg,
    alt: 'Tan leather eyeglasses case beside tortoiseshell reading glasses',
  },
];

export interface CategoryMeta {
  id: CategoryId;
  label: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: 'bottles', label: 'Bottles' },
  { id: 'electronics', label: 'Tech & Calc' },
  { id: 'keys_ids', label: 'Keys & IDs' },
  { id: 'books_eyewear', label: 'Books & Glasses' },
  { id: 'bags_other', label: 'Bags & Gear' },
];

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  bottles: 'Bottles',
  electronics: 'Tech & Calc',
  keys_ids: 'Keys & IDs',
  books_eyewear: 'Books & Glasses',
  bags_other: 'Bags & Gear',
};

function minsAgo(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3_600_000).toISOString();
}

export function createSampleItems(): BoardItem[] {
  return [
    {
      id: 'sample-found-milton-bottle',
      title: 'Blue Milton Steel Water Bottle',
      status: 'found',
      originalStatus: 'found',
      category: 'bottles',
      location: 'Sports Room Bench, Block B',
      occurredAt: minsAgo(45),
      createdAt: minsAgo(35),
      description:
        'Found a matte blue Milton-style insulated steel bottle near the basketball court bench after games period.',
      verificationQuestion: 'What mark or sticker is near the bottom of the bottle?',
      postedBy: 'Coach Verma',
      photoUrl: waterBottleImg,
      illustration: 'milton_bottle',
      photoAlt: 'Blue insulated stainless steel water bottle on a wooden court bench',
      messages: [],
    },
    {
      id: 'sample-lost-milton-bottle',
      title: 'Blue Milton Thermosteel Bottle (750ml)',
      status: 'lost',
      originalStatus: 'lost',
      category: 'bottles',
      location: 'Basketball Court, Block B',
      occurredAt: hoursAgo(2.5),
      createdAt: hoursAgo(2),
      description:
        'Lost my blue Milton stainless steel water bottle with black loop cap near the court steps.',
      postedBy: 'Aarav S.',
      illustration: 'milton_bottle',
      photoAlt: 'Illustration of a blue Milton Thermosteel insulated bottle',
      messages: [],
    },
    {
      id: 'sample-lost-casio-calc',
      title: 'Casio fx-991EX Scientific Calculator',
      status: 'lost',
      originalStatus: 'lost',
      category: 'electronics',
      location: 'Maths Lab 2, Second Floor',
      occurredAt: hoursAgo(4.5),
      createdAt: hoursAgo(4),
      description:
        'Black Casio ClassWiz scientific calculator with a faint white sticker mark on the back slide cover.',
      postedBy: 'Diya K.',
      illustration: 'casio_calc',
      photoAlt: 'Illustration of a black and silver Casio scientific calculator',
      messages: [],
    },
    {
      id: 'sample-found-school-id',
      title: 'Oakridge School ID Card & Lanyard',
      status: 'found',
      originalStatus: 'found',
      category: 'keys_ids',
      location: 'Main Gate Reception Desk',
      occurredAt: hoursAgo(6),
      createdAt: hoursAgo(5),
      description:
        'Student ID card inside a clear sleeve on a navy woven lanyard. Deposited safely at Gate 1 security register.',
      verificationQuestion: 'Which grade section and house color appear on the ID card?',
      postedBy: 'Guard Mishra',
      illustration: 'school_id',
      photoAlt: 'Illustration of a school ID card attached to a navy lanyard',
      messages: [
        {
          id: 'msg-sample-id-1',
          senderAlias: 'Guard Mishra',
          text: 'Kept safely in the Gate 1 desk drawer. Claimant can mention student grade and house color.',
          createdAt: hoursAgo(4.8),
          role: 'poster_note',
        },
      ],
    },
    {
      id: 'sample-found-house-keys',
      title: 'Brass House Keys & Colony Gate Fob',
      status: 'found',
      originalStatus: 'found',
      category: 'keys_ids',
      location: 'Oak Park Bench, Gate 2',
      occurredAt: hoursAgo(9),
      createdAt: hoursAgo(8),
      description:
        'Two Yale brass house keys and a green RFID society gate tag on a woven terracotta strap.',
      postedBy: 'Colony Security',
      photoUrl: houseKeysImg,
      illustration: 'keys',
      photoAlt: 'Brass house keys and green gate fob on a woven terracotta strap',
      messages: [],
    },
    {
      id: 'sample-returned-glasses',
      title: 'Tortoiseshell Reading Glasses & Case',
      status: 'returned',
      originalStatus: 'found',
      category: 'books_eyewear',
      location: 'Block C Society Mailroom',
      occurredAt: hoursAgo(28),
      createdAt: hoursAgo(27),
      returnedAt: hoursAgo(18),
      description:
        'Tan leather eyeglasses case left near the parcel shelf. Verified and handed back to Flat C-204.',
      postedBy: 'Priya M.',
      photoUrl: glassesCaseImg,
      illustration: 'glasses',
      photoAlt: 'Tan leather eyeglasses case beside tortoiseshell reading glasses',
      messages: [
        {
          id: 'msg-sample-glasses-1',
          senderAlias: 'Resident (Block C)',
          text: 'These are my mother’s reading glasses! Picking up from the mailroom counter now.',
          createdAt: hoursAgo(19),
          role: 'owner_claim',
        },
      ],
    },
  ];
}
