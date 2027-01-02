import { useEffect, useMemo, useState } from 'react';
import type { FlashcardMark, FlashcardSession, LanguageMode, StudyFlashcard } from '../types/aura';
import {
  buildStudyFlashcardSpeech,
  computeFlashcardProgress,
  shuffleFlashcards,
} from '../utils/auraLogic';
import { isSpeaking, speakText, stopSpeech, unlockSpeechAudio } from '../utils/speech';

interface FlashcardsOverlayProps {
  isOpen: boolean;
  isLoading: boolean;
  error: string;
  topicFallback: string;
  requestedCount: number;
  language: LanguageMode;
  session: FlashcardSession | null;
  onClose: () => void;
  onRetry: () => void;
  onLoadSample: () => void;
}

export function FlashcardsOverlay({
  isOpen,
  isLoading,
  error,
  topicFallback,
  requestedCount,
  language,
  session,
  onClose,
  onRetry,
  onLoadSample,
}: FlashcardsOverlayProps) {
  const [deckOrder, setDeckOrder] = useState<StudyFlashcard[]>([]);
  const [cardIdx, setCardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [marks, setMarks] = useState<Record<string, FlashcardMark>>({});
  const [filterMode, setFilterMode] = useState<'ALL' | 'LEARNING'>('ALL');
  const [finished, setFinished] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (!session) {
      setDeckOrder([]);
      setCardIdx(0);
      setIsFlipped(false);
      setShowHint(false);
      setMarks({});
      setFilterMode('ALL');
      setFinished(false);
      return;
    }
    setDeckOrder(session.cards);
    setCardIdx(0);
    setIsFlipped(false);
    setShowHint(false);
    setMarks({});
    setFilterMode('ALL');
    setFinished(false);
  }, [session]);

  const progress = useMemo(
    () => computeFlashcardProgress(deckOrder, marks),
    [deckOrder, marks]
  );

  const visibleCards = useMemo(() => {
    if (filterMode === 'LEARNING') {
      return deckOrder.filter((c) => marks[c.id] === 'LEARNING');
    }
    return deckOrder;
  }, [deckOrder, filterMode, marks]);

  const safeIdx = Math.min(cardIdx, Math.max(0, visibleCards.length - 1));
  const currentCard = visibleCards[safeIdx];

  useEffect(() => {
    if (!isOpen || isLoading || finished || !currentCard) return;
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === ' ' || e.key === 'Enter') {
        if (target?.tagName === 'BUTTON') return;
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setIsFlipped(false);
        setShowHint(false);
        setCardIdx((i) => Math.min(i + 1, Math.max(0, visibleCards.length - 1)));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIsFlipped(false);
        setShowHint(false);
        setCardIdx((i) => Math.max(0, i - 1));
      } else if (e.key === '1') {
        e.preventDefault();
        handleMarkCard('LEARNING');
      } else if (e.key === '2') {
        e.preventDefault();
        handleMarkCard('GOT_IT');
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  if (!isOpen) return null;

  const handleClose = () => {
    stopSpeech();
    setSpeaking(false);
    onClose();
  };

  const handleToggleSpeak = () => {
    if (!currentCard) return;
    unlockSpeechAudio();
    if (speaking || isSpeaking()) {
      stopSpeech();
      setSpeaking(false);
      return;
    }
    const text = buildStudyFlashcardSpeech(currentCard, isFlipped ? 'BACK' : 'FRONT');
    if (!text) return;
    setSpeaking(true);
    speakText(text, () => setSpeaking(false), session?.language || language);
  };

  const handleShuffle = () => {
    stopSpeech();
    setSpeaking(false);
    setDeckOrder((prev) => shuffleFlashcards(prev));
    setCardIdx(0);
    setIsFlipped(false);
    setShowHint(false);
    setFinished(false);
  };

  const handleMarkCard = (mark: FlashcardMark) => {
    if (!currentCard) return;
    stopSpeech();
    setSpeaking(false);
    const nextMarks = { ...marks, [currentCard.id]: mark };
    setMarks(nextMarks);

    const isLast = safeIdx >= visibleCards.length - 1;
    if (isLast) {
      if (filterMode === 'LEARNING') {
        const remainingLearning = deckOrder.filter((c) => nextMarks[c.id] === 'LEARNING');
        if (remainingLearning.length === 0) {
          setFilterMode('ALL');
          setFinished(true);
          return;
        }
        setCardIdx(0);
        setIsFlipped(false);
        setShowHint(false);
        return;
      }
      setFinished(true);
    } else {
      setIsFlipped(false);
      setShowHint(false);
      setCardIdx((i) => Math.min(i + 1, visibleCards.length - 1));
    }
  };

  const handleStudyMissedOnly = () => {
    setFilterMode('LEARNING');
    setCardIdx(0);
    setIsFlipped(false);
    setShowHint(false);
    setFinished(false);
  };

  const handleRestartAll = () => {
    setMarks({});
    setFilterMode('ALL');
    setCardIdx(0);
    setIsFlipped(false);
    setShowHint(false);
    setFinished(false);
  };

  const pct =
    visibleCards.length > 0
      ? Math.round(((finished ? visibleCards.length : safeIdx + 1) * 100) / visibleCards.length)
      : 0;

  return (
    <div className="overlay-screen" role="dialog" aria-modal="true" aria-label="Study Flashcards">
      <div className="quiz-stage flashcard-stage-wide">
        <header className="flex flex-col gap-2.5 border-b border-[var(--outline)] px-4 py-3 lg:px-6 lg:py-4">
          <div className="flex items-center justify-between gap-2.5">
            <button
              type="button"
              className="icon-circle-btn h-11 w-11 shrink-0"
              aria-label="Back from Flashcards"
              onClick={handleClose}
            >
              ←
            </button>
            <div className="min-w-0 flex-1">
              <div className="font-display truncate text-[16px] font-bold lg:text-[18px]">
                {session?.topicTitle || topicFallback || 'Study Flashcards'}
              </div>
              <div className="font-mono-aura truncate text-[11px] text-[var(--cyan)] tabular-nums">
                {session
                  ? `${progress.mastered}/${progress.total} mastered · ${session.language === 'HINGLISH' ? 'Hinglish' : 'English'}`
                  : `Generating ${requestedCount} cards`}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {session && !isLoading && (
                <>
                  <button
                    type="button"
                    className="icon-circle-btn h-10 w-10"
                    aria-label="Shuffle flashcards"
                    title="Shuffle deck"
                    onClick={handleShuffle}
                  >
                    ⇄
                  </button>
                  <button
                    type="button"
                    className={`icon-circle-btn h-10 w-10 ${speaking ? 'cyan-ring' : ''}`}
                    aria-label={speaking ? 'Stop reading flashcard' : 'Read flashcard aloud'}
                    title={speaking ? 'Stop audio' : 'Listen'}
                    onClick={handleToggleSpeak}
                  >
                    🔊
                  </button>
                </>
              )}
            </div>
          </div>

          {session && !isLoading && (
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[rgba(255,255,255,0.08)]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[var(--purple)] via-[var(--cyan)] to-[var(--amber)] transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          )}
        </header>

        <div className="flex flex-1 min-h-0 flex-col lg:flex-row">
          <div className="flex flex-1 min-h-0 flex-col overflow-y-auto px-4 py-4 lg:px-8 lg:py-6">
            {isLoading ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
                <span className="spinner h-7 w-7 text-[var(--cyan)]" aria-hidden="true" />
                <div className="font-display text-[18px] font-bold">Crafting your flashcards...</div>
                <p className="max-w-[320px] text-[13.5px] text-[var(--ink-muted)]">
                  Turning “{topicFallback}” into {requestedCount} crisp active-recall flip cards.
                </p>
              </div>
            ) : error ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
                <div
                  role="alert"
                  className="max-w-[420px] rounded-2xl border border-[rgba(255,94,126,0.48)] bg-[rgba(255,94,126,0.14)] px-4 py-3 text-[13.5px] text-[var(--coral)]"
                >
                  {error}
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    className="btn-primary-grad h-11 w-auto rounded-[14px] px-5 text-[14px]"
                    onClick={onRetry}
                  >
                    Try Again
                  </button>
                  <button
                    type="button"
                    className="mini-action-btn min-h-[44px] border-[rgba(0,245,212,0.5)] text-[var(--cyan)]"
                    onClick={onLoadSample}
                  >
                    Preview Sample Cards
                  </button>
                </div>
              </div>
            ) : finished && session ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
                <div className="quiz-result-ring" aria-label={`Mastery ${progress.percent} percent`}>
                  {progress.percent}%
                </div>
                <div>
                  <h2 className="font-display text-[24px] font-bold">Deck Round Complete</h2>
                  <p className="font-mono-aura mt-1 text-[12.5px] text-[var(--ink-muted)] tabular-nums">
                    <span>{progress.mastered} Got It</span>
                    <span aria-hidden="true"> · </span>
                    <span>{progress.learning} Still Learning</span>
                    <span aria-hidden="true"> · </span>
                    <span>{progress.total} Total</span>
                  </p>
                </div>
                <div className="mt-1 flex flex-wrap justify-center gap-2.5">
                  {progress.learning > 0 && (
                    <button
                      type="button"
                      className="btn-primary-grad h-11 w-auto rounded-[14px] px-5 text-[14px]"
                      onClick={handleStudyMissedOnly}
                    >
                      Study {progress.learning} Still Learning
                    </button>
                  )}
                  <button
                    type="button"
                    className="mini-action-btn min-h-[44px] border-[rgba(0,245,212,0.5)] text-[var(--cyan)]"
                    onClick={handleRestartAll}
                  >
                    Restart Deck
                  </button>
                  <button
                    type="button"
                    className="mini-action-btn min-h-[44px]"
                    onClick={handleClose}
                  >
                    Back to Composer
                  </button>
                </div>
              </div>
            ) : currentCard ? (
              <div className="mx-auto flex w-full max-w-[740px] flex-1 flex-col justify-center gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div
                    className="flex items-center gap-1 rounded-full border border-[var(--outline)] bg-[rgba(9,8,20,0.75)] p-0.5"
                    role="tablist"
                    aria-label="Filter flashcards"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={filterMode === 'ALL'}
                      className={`engine-chip min-h-[34px] border-0 ${filterMode === 'ALL' ? 'active' : ''}`}
                      onClick={() => {
                        setFilterMode('ALL');
                        setCardIdx(0);
                        setIsFlipped(false);
                        setShowHint(false);
                      }}
                    >
                      All ({deckOrder.length})
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={filterMode === 'LEARNING'}
                      disabled={progress.learning === 0}
                      className={`engine-chip min-h-[34px] border-0 ${filterMode === 'LEARNING' ? 'active' : ''}`}
                      onClick={() => {
                        setFilterMode('LEARNING');
                        setCardIdx(0);
                        setIsFlipped(false);
                        setShowHint(false);
                      }}
                    >
                      Need Review ({progress.learning})
                    </button>
                  </div>

                  <span className="font-mono-aura text-[12px] text-[var(--ink-muted)] tabular-nums">
                    Card {safeIdx + 1} of {visibleCards.length}
                  </span>
                </div>

                {/* 3D Flip Card Stage */}
                <div className="flip-scene flex-1 lg:max-h-[460px]">
                  <button
                    type="button"
                    className={`flip-card ${isFlipped ? 'flipped' : ''}`}
                    aria-pressed={isFlipped}
                    aria-label={isFlipped ? 'Flashcard answer showing. Click to flip back to question.' : 'Flashcard question showing. Click to reveal answer.'}
                    onClick={() => setIsFlipped((f) => !f)}
                  >
                    <div className="flip-face flip-front">
                      <div className="flex w-full items-center justify-between gap-2 text-[11.5px] font-mono-aura">
                        <span className="text-[var(--cyan)] font-bold">QUESTION</span>
                        <span className="text-[var(--ink-muted)] truncate">
                          {currentCard.tag || session?.topicTitle}
                        </span>
                      </div>
                      <div className="my-auto py-4 text-center max-w-[540px]">
                        <p className="font-display text-[clamp(20px,3vw,30px)] font-bold leading-[1.3] text-[var(--ink)]">
                          {currentCard.front}
                        </p>
                        {showHint && currentCard.hint && (
                          <p className="mt-4 rounded-xl bg-[rgba(255,209,102,0.12)] px-3.5 py-2 text-[13.5px] text-[var(--amber)]">
                            Hint: {currentCard.hint}
                          </p>
                        )}
                      </div>
                      <div className="font-mono-aura text-[11.5px] text-[var(--ink-subtle)]">
                        Tap card or press Space to flip
                      </div>
                    </div>

                    <div className="flip-face flip-back">
                      <div className="flex w-full items-center justify-between gap-2 text-[11.5px] font-mono-aura">
                        <span className="text-[var(--amber)] font-bold">ANSWER</span>
                        <span className="text-[var(--ink-muted)] truncate">
                          {marks[currentCard.id] === 'GOT_IT'
                            ? 'Marked: Got It'
                            : marks[currentCard.id] === 'LEARNING'
                            ? 'Marked: Learning'
                            : currentCard.tag || session?.topicTitle}
                        </span>
                      </div>
                      <div className="my-auto w-full max-w-[600px] py-4 text-left">
                        <p className="text-[clamp(14.5px,1.7vw,17.5px)] font-normal leading-[1.68] text-[var(--ink)]">
                          {currentCard.back}
                        </p>
                      </div>
                      <div className="font-mono-aura text-[11.5px] text-[var(--cyan)]">
                        Tap to flip back · Rate below
                      </div>
                    </div>
                  </button>
                </div>

                {currentCard.hint && !isFlipped && (
                  <div className="flex justify-center">
                    <button
                      type="button"
                      className="mini-action-btn min-h-[38px] text-[var(--amber)]"
                      onClick={() => setShowHint((h) => !h)}
                    >
                      {showHint ? 'Hide Hint' : 'Show Hint'}
                    </button>
                  </div>
                )}
              </div>
            ) : null}
          </div>

          {/* Desktop Deck Progress & Index Sidebar */}
          {session && !isLoading && !error && (
            <aside
              className="hidden lg:flex w-[300px] shrink-0 flex-col border-l border-[var(--outline)] bg-[rgba(13,11,28,0.72)] p-5 overflow-hidden"
              aria-label="Deck mastery progress and card index"
            >
              <div className="grid grid-cols-3 gap-2 pb-4 border-b border-[rgba(51,45,92,0.65)] text-center">
                <div>
                  <div className="font-display text-[20px] font-bold text-[var(--cyan)] tabular-nums">
                    {progress.mastered}
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)]">Got It</div>
                </div>
                <div>
                  <div className="font-display text-[20px] font-bold text-[var(--amber)] tabular-nums">
                    {progress.learning}
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)]">Learning</div>
                </div>
                <div>
                  <div className="font-display text-[20px] font-bold text-[var(--ink)] tabular-nums">
                    {Math.max(0, progress.total - progress.mastered - progress.learning)}
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)]">Left</div>
                </div>
              </div>

              <div className="mt-4 mb-2 font-mono-aura text-[11px] font-semibold text-[var(--ink-muted)]">
                Cards ({visibleCards.length})
              </div>
              <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-1.5">
                {visibleCards.map((c, idx) => {
                  const status = marks[c.id];
                  const active = !finished && idx === safeIdx;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setFinished(false);
                        setCardIdx(idx);
                        setIsFlipped(false);
                        setShowHint(false);
                      }}
                      className={`flex items-start justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors ${
                        active
                          ? 'border-[var(--cyan)] bg-[rgba(0,245,212,0.1)]'
                          : 'border-transparent bg-[rgba(255,255,255,0.025)] hover:border-[var(--outline)]'
                      }`}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12.5px] font-medium text-[var(--ink)]">
                          {idx + 1}. {c.front}
                        </span>
                      </span>
                      <span
                        className={`font-mono-aura shrink-0 text-[10px] font-bold ${
                          status === 'GOT_IT'
                            ? 'text-[var(--cyan)]'
                            : status === 'LEARNING'
                            ? 'text-[var(--amber)]'
                            : 'text-[var(--ink-subtle)]'
                        }`}
                      >
                        {status === 'GOT_IT' ? 'OK' : status === 'LEARNING' ? 'REV' : '—'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 pt-3 border-t border-[rgba(51,45,92,0.65)] text-[11px] text-[var(--ink-subtle)] font-mono-aura leading-relaxed">
                Shortcuts: Space flip · ←/→ navigate · 1 Learning · 2 Got It
              </div>
            </aside>
          )}
        </div>

        {session && !isLoading && !error && !finished && currentCard && (
          <footer className="flex flex-col gap-2.5 border-t border-[var(--outline)] bg-[rgba(19,17,38,0.96)] px-4 py-3 lg:flex-row lg:items-center lg:justify-between lg:px-6">
            <div className="grid grid-cols-2 gap-2.5 lg:order-2 lg:w-[340px]">
              <button
                type="button"
                className="flash-action-btn learning"
                onClick={() => handleMarkCard('LEARNING')}
              >
                Still Learning
              </button>
              <button
                type="button"
                className="flash-action-btn mastered"
                onClick={() => handleMarkCard('GOT_IT')}
              >
                Got It
              </button>
            </div>
            <div className="flex items-center justify-between gap-2 lg:order-1 lg:gap-2.5">
              <button
                type="button"
                className="mini-action-btn min-h-[42px] px-4"
                disabled={safeIdx === 0}
                onClick={() => {
                  setIsFlipped(false);
                  setShowHint(false);
                  setCardIdx((i) => Math.max(0, i - 1));
                }}
              >
                ← Prev
              </button>
              <button
                type="button"
                className="mini-action-btn min-h-[42px] border-[rgba(0,245,212,0.5)] px-5 text-[var(--cyan)]"
                onClick={() => setIsFlipped((f) => !f)}
              >
                {isFlipped ? 'Show Question' : 'Flip Card'}
              </button>
              <button
                type="button"
                className="mini-action-btn min-h-[42px] px-4"
                disabled={safeIdx >= visibleCards.length - 1}
                onClick={() => {
                  setIsFlipped(false);
                  setShowHint(false);
                  setCardIdx((i) => Math.min(i + 1, visibleCards.length - 1));
                }}
              >
                Next →
              </button>
            </div>
          </footer>
        )}
      </div>
    </div>
  );
}
