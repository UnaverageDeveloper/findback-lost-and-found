import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ImagePlus,
  KeyRound,
  Loader2,
  Lock,
  Trash2,
} from 'lucide-react';
import type { BoardItem, CategoryId, OriginalStatus } from '../types/lostAndFound';
import { CATEGORIES, DEMO_PHOTO_PRESETS } from '../data/sampleItems';
import { compressImageToBase64 } from '../utils/imageCompression';
import { toDateTimeLocalValue } from '../utils/timeFormat';
import { BottomSheet } from './BottomSheet';

interface PostItemModalProps {
  onClose: () => void;
  onSubmitItem: (item: BoardItem) => void;
}

const LANDMARK_HINTS = [
  'Basketball Court, Block B',
  'Main Gate Reception',
  'Maths Lab 2',
  'Library Steps',
  'Central Park Bench',
];

export function PostItemModal({
  onClose,
  onSubmitItem,
}: PostItemModalProps) {
  const [status, setStatus] = useState<OriginalStatus>('lost');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CategoryId>('bottles');
  const [location, setLocation] = useState('');
  const [occurredAt, setOccurredAt] = useState(() => toDateTimeLocalValue());
  const [description, setDescription] = useState('');
  const [verificationQuestion, setVerificationQuestion] = useState('');
  const [postedBy, setPostedBy] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>();
  const [photoBytes, setPhotoBytes] = useState<number | null>(null);
  const [photoPresetLabel, setPhotoPresetLabel] = useState<string | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [formError, setFormError] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setOccurredAt(toDateTimeLocalValue());
    setFormError('');
    setPhotoError('');
    const timer = window.setTimeout(() => titleInputRef.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, []);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setPhotoError('');
    setCompressing(true);
    try {
      const result = await compressImageToBase64(file);
      setPhotoDataUrl(result.dataUrl);
      setPhotoBytes(result.approximateBytes);
      setPhotoPresetLabel(null);
    } catch (err) {
      setPhotoError(
        err instanceof Error ? err.message : 'Unable to process image.'
      );
      setPhotoDataUrl(undefined);
      setPhotoBytes(null);
      setPhotoPresetLabel(null);
    } finally {
      setCompressing(false);
    }
  }

  function handleClearPhoto() {
    setPhotoDataUrl(undefined);
    setPhotoBytes(null);
    setPhotoPresetLabel(null);
    setPhotoError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function handleSelectDemoPreset(preset: (typeof DEMO_PHOTO_PRESETS)[number]) {
    setPhotoError('');
    setPhotoDataUrl(preset.src);
    setPhotoBytes(null);
    setPhotoPresetLabel(preset.label);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function resetFields() {
    setStatus('lost');
    setTitle('');
    setCategory('bottles');
    setLocation('');
    setOccurredAt(toDateTimeLocalValue());
    setDescription('');
    setVerificationQuestion('');
    setPostedBy('');
    handleClearPhoto();
    setFormError('');
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (compressing) return;

    const cleanTitle = title.trim();
    const cleanLocation = location.trim();
    if (!cleanTitle) {
      setFormError('Please enter a short item title (e.g. Blue Milton Bottle).');
      titleInputRef.current?.focus();
      return;
    }
    if (!cleanLocation) {
      setFormError('Please add where it was lost or found (e.g. Gate 2, Block B).');
      return;
    }

    const nowIso = new Date().toISOString();
    const parsedOccurred = Date.parse(occurredAt);
    const occurredIso = Number.isNaN(parsedOccurred)
      ? nowIso
      : new Date(parsedOccurred).toISOString();

    const newItem: BoardItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: cleanTitle,
      status,
      originalStatus: status,
      category,
      location: cleanLocation,
      occurredAt: occurredIso,
      createdAt: nowIso,
      description: description.trim(),
      verificationQuestion:
        status === 'found' && verificationQuestion.trim()
          ? verificationQuestion.trim()
          : undefined,
      postedBy: postedBy.trim() || 'Neighbor',
      photoUrl: photoDataUrl,
      photoAlt: `${status === 'lost' ? 'Lost' : 'Found'} ${cleanTitle}`,
      messages: [],
    };

    onSubmitItem(newItem);
    resetFields();
  }

  return (
    <BottomSheet
      onClose={onClose}
      titleId="report-modal-title"
      closeLabel="Close report form"
      maxHeightClass="max-h-[92dvh]"
      title={
        <h2 className="font-headline text-[18px] font-semibold leading-[24px] text-on-surface">
          Report item
        </h2>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5" noValidate>
        {/* Lost / Found Segmented Choice */}
        <div>
          <span className="block font-body text-[12px] font-semibold text-on-surface-variant mb-1.5">
            Item status
          </span>
          <div className="grid grid-cols-2 gap-1 p-1 rounded-[12px] bg-surface-low border border-outline-variant/70">
            <button
              type="button"
              aria-pressed={status === 'lost'}
              onClick={() => setStatus('lost')}
              className={`flex items-center justify-center gap-2 min-h-[40px] rounded-[8px] text-[13px] font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                status === 'lost'
                  ? 'bg-lost text-on-lost shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span>I lost this</span>
            </button>
            <button
              type="button"
              aria-pressed={status === 'found'}
              onClick={() => setStatus('found')}
              className={`flex items-center justify-center gap-2 min-h-[40px] rounded-[8px] text-[13px] font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                status === 'found'
                  ? 'bg-found text-on-found shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span>I found this</span>
            </button>
          </div>
        </div>

        {/* Item Title */}
        <div>
          <label
            htmlFor="report-title"
            className="block font-body text-[12px] font-semibold text-on-surface-variant mb-1"
          >
            Item name <span className="text-lost">*</span>
          </label>
          <input
            ref={titleInputRef}
            id="report-title"
            type="text"
            required
            maxLength={80}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (formError) setFormError('');
            }}
            placeholder="e.g. Blue Milton bottle, Casio calculator, House keys"
            className="w-full rounded-[10px] border border-outline-variant bg-surface-lowest px-3 py-2.5 font-body text-[14px] text-on-surface placeholder:text-on-surface-variant/75 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        {/* Category Selector */}
        <div>
          <span className="block font-body text-[12px] font-semibold text-on-surface-variant mb-1.5">
            Category
          </span>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => {
              const selected = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setCategory(cat.id)}
                  className={`min-h-[34px] px-3 py-1 rounded-full text-[12px] font-semibold cursor-pointer active:scale-[0.97] transition-colors duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    selected
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-low text-on-surface-variant border border-outline-variant hover:bg-surface-container'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Location + Quick Landmark Chips */}
        <div>
          <label
            htmlFor="report-location"
            className="block font-body text-[12px] font-semibold text-on-surface-variant mb-1"
          >
            Location <span className="text-lost">*</span>
          </label>
          <input
            id="report-location"
            type="text"
            required
            maxLength={80}
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              if (formError) setFormError('');
            }}
            placeholder="e.g. Basketball Court, Block B"
            className="w-full rounded-[10px] border border-outline-variant bg-surface-lowest px-3 py-2.5 font-body text-[14px] text-on-surface placeholder:text-on-surface-variant/75 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1.5">
            {LANDMARK_HINTS.map((hint) => (
              <button
                key={hint}
                type="button"
                onClick={() => setLocation(hint)}
                className="px-2.5 py-1 rounded-full bg-surface-low border border-outline-variant/80 text-[11px] font-medium text-on-surface-variant whitespace-nowrap shrink-0 cursor-pointer hover:bg-surface-container"
              >
                {hint}
              </button>
            ))}
          </div>
        </div>

        {/* Date/Time & Display Alias */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label
              htmlFor="report-datetime"
              className="block font-body text-[12px] font-semibold text-on-surface-variant mb-1"
            >
              Date &amp; time
            </label>
            <input
              id="report-datetime"
              type="datetime-local"
              value={occurredAt}
              onChange={(e) => setOccurredAt(e.target.value)}
              className="w-full rounded-[10px] border border-outline-variant bg-surface-lowest px-3 py-2 font-mono text-[12px] text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label
              htmlFor="report-poster"
              className="block font-body text-[12px] font-semibold text-on-surface-variant mb-1"
            >
              Your name / block
            </label>
            <input
              id="report-poster"
              type="text"
              maxLength={40}
              value={postedBy}
              onChange={(e) => setPostedBy(e.target.value)}
              placeholder="e.g. Aarav S. (no phone)"
              className="w-full rounded-[10px] border border-outline-variant bg-surface-lowest px-3 py-2 font-body text-[13px] text-on-surface placeholder:text-on-surface-variant/75 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        {/* Short Description */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label
              htmlFor="report-description"
              className="font-body text-[12px] font-semibold text-on-surface-variant"
            >
              Short description
            </label>
            <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
              {description.length}/240
            </span>
          </div>
          <textarea
            id="report-description"
            rows={2}
            maxLength={240}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Color, brand, sticker, or distinguishing mark..."
            className="w-full rounded-[10px] border border-outline-variant bg-surface-lowest p-3 font-body text-[14px] leading-[20px] text-on-surface placeholder:text-on-surface-variant/75 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        {/* Secret Verification Question (Found items only) */}
        <AnimatePresence initial={false}>
          {status === 'found' && (
            <motion.div
              key="verification-question-field"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              className="overflow-hidden"
            >
              <div className="p-3 rounded-[12px] bg-tertiary-container/45 border border-tertiary/25 flex flex-col gap-1.5">
                <label
                  htmlFor="report-verification-question"
                  className="flex items-center gap-1.5 font-body text-[12px] font-semibold text-on-tertiary-container"
                >
                  <KeyRound className="w-3.5 h-3.5 text-tertiary shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span>Secret verification question (optional)</span>
                </label>
                <input
                  id="report-verification-question"
                  type="text"
                  maxLength={120}
                  value={verificationQuestion}
                  onChange={(e) => setVerificationQuestion(e.target.value)}
                  placeholder="e.g. What sticker is on the back? or What name is inside?"
                  className="w-full rounded-[10px] border border-outline-variant bg-surface-lowest px-3 py-2 font-body text-[13px] text-on-surface placeholder:text-on-surface-variant/75 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                <p className="font-body text-[11px] leading-[15px] text-on-tertiary-container/80">
                  Shown to claimants when they tap &ldquo;This is mine&rdquo; so only the true owner can verify—never reveal your answer publicly.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Optional Photo Upload (Client-side Compressed Base64) */}
        <div>
          <span className="block font-body text-[12px] font-semibold text-on-surface-variant mb-1">
            Photo (optional, auto-compressed locally)
          </span>
          <input
            ref={fileInputRef}
            id="report-photo-input"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="sr-only"
          />

          {!photoDataUrl ? (
            <label
              htmlFor="report-photo-input"
              className="flex items-center justify-center gap-2 min-h-[56px] px-4 py-3 rounded-[12px] border border-dashed border-outline bg-surface-low/60 text-on-surface-variant hover:bg-surface-low cursor-pointer transition-colors duration-120"
            >
              {compressing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-primary" aria-hidden="true" />
                  <span className="font-body text-[13px] font-medium">
                    Compressing photo...
                  </span>
                </>
              ) : (
                <>
                  <ImagePlus className="w-4 h-4 text-primary" strokeWidth={2} aria-hidden="true" />
                  <span className="font-body text-[13px] font-medium">
                    Upload photo from phone or desktop
                  </span>
                </>
              )}
            </label>
          ) : (
            <div className="flex items-center justify-between gap-3 p-2.5 rounded-[12px] bg-surface-low border border-outline-variant">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={photoDataUrl}
                  alt="Uploaded item preview"
                  className="w-14 h-14 rounded-[8px] object-cover shrink-0 bg-surface-lowest"
                />
                <div className="min-w-0">
                  <p className="font-body text-[13px] font-semibold text-on-surface truncate">
                    {photoPresetLabel
                      ? `Demo photo: ${photoPresetLabel}`
                      : 'Photo attached'}
                  </p>
                  {photoBytes !== null ? (
                    <p className="font-mono text-[11px] text-on-surface-variant tabular-nums">
                      Compressed to {Math.max(1, Math.round(photoBytes / 1024))} KB
                    </p>
                  ) : (
                    <p className="font-body text-[11px] text-on-surface-variant">
                      Sample preset ready to post
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={handleClearPhoto}
                aria-label="Remove uploaded photo"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-lowest text-on-surface-variant border border-outline-variant hover:text-error cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Trash2 className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          )}

          {photoError && (
            <p role="alert" className="mt-1 font-body text-[12px] font-medium text-error">
              {photoError}
            </p>
          )}

          {/* 1-Tap Demo Photo Presets */}
          <div className="mt-2 flex flex-col gap-1.5">
            <span className="font-body text-[11px] font-medium text-on-surface-variant">
              Or try a sample photo:
            </span>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_PHOTO_PRESETS.map((preset) => {
                const isSelected = photoDataUrl === preset.src;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectDemoPreset(preset)}
                    className={`flex items-center gap-1.5 min-h-[40px] p-1.5 rounded-[10px] border text-left cursor-pointer transition-colors duration-120 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      isSelected
                        ? 'bg-primary/8 border-primary ring-1 ring-primary/30 text-primary'
                        : 'bg-surface-low/70 border-outline-variant text-on-surface-variant hover:bg-surface-low hover:text-on-surface'
                    }`}
                  >
                    <img
                      src={preset.src}
                      alt=""
                      className="w-7 h-7 rounded-[6px] object-cover shrink-0 bg-surface-lowest"
                    />
                    <span className="font-body text-[11px] font-semibold leading-[13px] truncate">
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-2 rounded-[8px] bg-surface border border-outline-variant/60 text-on-surface-variant">
          <Lock className="w-3.5 h-3.5 text-primary shrink-0" strokeWidth={2} aria-hidden="true" />
          <span className="font-body text-[12px]">
            Keep personal phone numbers and emails out—connect privately in-app.
          </span>
        </div>

        {formError && (
          <div
            role="alert"
            className="flex items-center gap-2 px-3 py-2 rounded-[10px] bg-error-container text-on-error-container text-[13px] font-medium"
          >
            <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={compressing}
          className="inline-flex items-center justify-center w-full min-h-[44px] px-5 py-2.5 rounded-full bg-primary text-on-primary text-[14px] font-semibold cursor-pointer hover:bg-primary-container active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-120 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          {compressing ? 'Preparing photo...' : `Post ${status === 'lost' ? 'Lost' : 'Found'} Item`}
        </button>
      </form>
    </BottomSheet>
  );
}
