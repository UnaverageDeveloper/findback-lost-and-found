import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  Lock,
  Send,
} from 'lucide-react';
import type { BoardItem } from '../types/lostAndFound';
import { containsContactInfo, formatShortDateTime } from '../utils/timeFormat';
import { BottomSheet } from './BottomSheet';
import { ItemThumbnail } from './ItemThumbnail';
import { StatusBadge } from './StatusBadge';

interface ConnectDrawerProps {
  item: BoardItem | null;
  onClose: () => void;
  onSendMessage: (
    itemId: string,
    senderAlias: string,
    text: string,
    verificationAnswer?: string
  ) => void;
  onMarkReturned: (itemId: string) => void;
}

export function ConnectDrawer({
  item,
  onClose,
  onSendMessage,
  onMarkReturned,
}: ConnectDrawerProps) {
  const [senderAlias, setSenderAlias] = useState('');
  const [verificationAnswer, setVerificationAnswer] = useState('');
  const [verificationError, setVerificationError] = useState('');
  const [messageText, setMessageText] = useState('');
  const [errorText, setErrorText] = useState('');
  const [justSent, setJustSent] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const answerInputRef = useRef<HTMLInputElement>(null);

  const itemId = item?.id;
  useEffect(() => {
    if (!itemId) return;
    setVerificationAnswer('');
    setVerificationError('');
    setMessageText('');
    setErrorText('');
    setJustSent(false);
  }, [itemId]);

  if (!item) return null;

  const isFound = item.status === 'found';
  const isReturned = item.status === 'returned';

  const heading = isFound
    ? 'This is mine'
    : item.status === 'lost'
      ? 'I found this'
      : 'Item verification notes';

  const quickReplies = isFound
    ? [
        'I can describe a unique mark or sticker on it.',
        'Can we verify and meet at the Colony Gate desk?',
      ]
    : [
        'I found this and left it at Gate 1 security desk.',
        'I have it safe—share one detail to verify.',
      ];

  const hasVerificationLock = Boolean(
    isFound && item.verificationQuestion && item.verificationQuestion.trim()
  );

  const showPrivacyWarning =
    containsContactInfo(messageText) ||
    containsContactInfo(senderAlias) ||
    containsContactInfo(verificationAnswer);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!item) return;

    const cleanAnswer = verificationAnswer.trim();
    if (hasVerificationLock && cleanAnswer.length < 2) {
      setVerificationError(
        'Please answer the finder’s verification question before sending.'
      );
      answerInputRef.current?.focus();
      return;
    }

    const trimmed = messageText.trim();
    if (trimmed.length < 3) {
      setErrorText('Please write a short verification note (at least 3 characters).');
      inputRef.current?.focus();
      return;
    }

    onSendMessage(
      item.id,
      senderAlias.trim() || 'Neighbor',
      trimmed,
      hasVerificationLock ? cleanAnswer : undefined
    );
    setVerificationAnswer('');
    setVerificationError('');
    setMessageText('');
    setErrorText('');
    setJustSent(true);
  }

  return (
    <BottomSheet
      onClose={onClose}
      titleId="connect-drawer-title"
      closeLabel="Close message drawer"
      title={
        <h2 className="font-headline text-[18px] font-semibold leading-[24px] text-on-surface">
          {heading}
        </h2>
      }
    >
      {/* Item Summary */}
      <div className="flex items-center gap-3 p-3 rounded-[12px] bg-surface-low border border-outline-variant/70">
        <ItemThumbnail item={item} size="sm" />
        <div className="min-w-0 flex-1 flex flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <StatusBadge status={item.status} />
            <span className="font-body text-[12px] text-on-surface-variant truncate">
              Posted by {item.postedBy}
            </span>
          </div>
          <p className="font-headline text-[15px] font-semibold text-on-surface truncate">
            {item.title}
          </p>
          <p className="font-body text-[12px] text-on-surface-variant truncate">
            {item.location}
          </p>
        </div>
      </div>

      {/* Privacy Notice */}
      <div className="flex items-center gap-2 px-3 py-2 rounded-[8px] bg-surface border border-outline-variant/70 text-on-surface-variant">
        <Lock className="w-4 h-4 text-primary shrink-0" strokeWidth={2} aria-hidden="true" />
        <p className="font-body text-[12px] leading-[17px]">
          In-app relay only. No phone numbers or email addresses are shown or stored publicly.
        </p>
      </div>

      {/* Saved Per-Item Messages */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h3 className="font-body text-[13px] font-semibold text-on-surface">
            Saved verification notes
          </h3>
          <span className="font-mono text-[11px] font-medium text-on-surface-variant tabular-nums">
            {item.messages.length}
          </span>
        </div>

        {item.messages.length === 0 ? (
          <p className="font-body text-[13px] text-on-surface-variant bg-surface-low/60 border border-outline-variant/50 rounded-[10px] px-3 py-2.5">
            No messages on this item yet. Send a quick note below to verify ownership or coordinate desk pickup.
          </p>
        ) : (
          <ul className="flex flex-col gap-2 max-h-44 overflow-y-auto pr-0.5">
            {item.messages.map((msg) => (
              <li
                key={msg.id}
                className="rounded-[10px] bg-surface border border-outline-variant/70 px-3 py-2 flex flex-col gap-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-body text-[12px] font-semibold text-primary">
                    {msg.senderAlias}
                  </span>
                  <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
                    {formatShortDateTime(msg.createdAt)}
                  </span>
                </div>
                {msg.verificationAnswer && (
                  <p className="font-body text-[12px] font-medium text-on-tertiary-container bg-tertiary-container/60 rounded-[6px] px-2 py-1">
                    Verification answer: {msg.verificationAnswer}
                  </p>
                )}
                <p className="font-body text-[13px] leading-[18px] text-on-surface">
                  {msg.text}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Compose Form */}
      {!isReturned && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
          <div className="flex flex-wrap gap-1.5">
            {quickReplies.map((reply) => (
              <button
                key={reply}
                type="button"
                onClick={() => {
                  setMessageText(reply);
                  setErrorText('');
                  inputRef.current?.focus();
                }}
                className="inline-flex items-center min-h-[32px] px-2.5 py-1 rounded-full bg-surface-low text-on-surface border border-outline-variant text-[12px] font-medium cursor-pointer hover:bg-surface-container active:scale-[0.97] transition-colors duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {reply}
              </button>
            ))}
          </div>

          <div>
            <label
              htmlFor="connect-alias"
              className="block font-body text-[12px] font-semibold text-on-surface-variant mb-1"
            >
              Your name or block (optional)
            </label>
            <input
              id="connect-alias"
              type="text"
              maxLength={40}
              value={senderAlias}
              onChange={(e) => setSenderAlias(e.target.value)}
              placeholder="e.g. Rohan (8-B) or Flat B-204"
              className="w-full rounded-[10px] border border-outline-variant bg-surface-lowest px-3 py-2 font-body text-[14px] text-on-surface placeholder:text-on-surface-variant/75 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {hasVerificationLock && (
            <div className="p-3 rounded-[12px] bg-tertiary-container/65 border border-tertiary/30 flex flex-col gap-2">
              <div className="flex items-start gap-2">
                <KeyRound
                  className="w-4 h-4 text-tertiary shrink-0 mt-0.5"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-body text-[12px] font-semibold text-on-tertiary-container">
                    Claim verification lock
                  </p>
                  <p className="font-body text-[13px] font-medium leading-[18px] text-on-surface mt-0.5">
                    {item.verificationQuestion}
                  </p>
                </div>
              </div>
              <div>
                <label
                  htmlFor="connect-verification-answer"
                  className="sr-only"
                >
                  Answer verification question
                </label>
                <input
                  ref={answerInputRef}
                  id="connect-verification-answer"
                  type="text"
                  maxLength={140}
                  value={verificationAnswer}
                  onChange={(e) => {
                    setVerificationAnswer(e.target.value);
                    if (verificationError) setVerificationError('');
                  }}
                  placeholder="Answer the finder’s question to verify..."
                  className="w-full rounded-[10px] border border-tertiary/35 bg-surface-lowest px-3 py-2 font-body text-[13px] text-on-surface placeholder:text-on-surface-variant/75 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                {verificationError && (
                  <p role="alert" className="mt-1 font-body text-[12px] font-medium text-error">
                    {verificationError}
                  </p>
                )}
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="connect-message"
              className="block font-body text-[12px] font-semibold text-on-surface-variant mb-1"
            >
              Verification or handoff note
            </label>
            <textarea
              ref={inputRef}
              id="connect-message"
              rows={3}
              maxLength={300}
              value={messageText}
              onChange={(e) => {
                setMessageText(e.target.value);
                if (errorText) setErrorText('');
              }}
              placeholder="Describe a unique mark or suggest meeting at Gate 1 / Reception..."
              className="w-full rounded-[10px] border border-outline-variant bg-surface-lowest p-3 font-body text-[14px] leading-[20px] text-on-surface placeholder:text-on-surface-variant/75 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            {errorText && (
              <p role="alert" className="mt-1 font-body text-[12px] font-medium text-error">
                {errorText}
              </p>
            )}
          </div>

          {showPrivacyWarning && (
            <div className="flex items-start gap-2 px-3 py-2 rounded-[8px] bg-lost-container text-on-lost-container border border-lost/25 text-[12px]">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2} aria-hidden="true" />
              <span>
                Privacy tip: Avoid sharing phone numbers or emails. Use the school reception or colony gate desk for handoff.
              </span>
            </div>
          )}

          <AnimatePresence>
            {justSent && (
              <motion.div
                role="status"
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.98 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
                className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-[10px] bg-found-container text-on-found-container border border-found/30"
              >
                <div className="flex items-center gap-2 text-[13px] font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-found shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span>Your message has successfully been sent.</span>
                </div>
                {!isReturned && (
                  <button
                    type="button"
                    onClick={() => {
                      onMarkReturned(item.id);
                      onClose();
                    }}
                    className="text-[12px] font-semibold underline underline-offset-2 shrink-0 cursor-pointer"
                  >
                    Mark returned
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 w-full min-h-[44px] px-5 py-2.5 rounded-full bg-primary text-on-primary text-[14px] font-semibold cursor-pointer hover:bg-primary-container active:scale-[0.98] transition-colors duration-120 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <Send className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            <span>Send in-app message</span>
          </button>
        </form>
      )}
    </BottomSheet>
  );
}
