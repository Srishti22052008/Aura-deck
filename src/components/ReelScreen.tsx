import { useEffect, useRef, useState } from 'react';
import type { Deck, ExpressionKind, FlashCard } from '../types/aura';
import { unlockSpeechAudio } from '../utils/speech';

interface ReelScreenProps {
  deck: Deck;
  currentCardIdx: number;
  onChangeCardIdx: (idx: number) => void;
  isSpeaking: boolean;
  isSaved: boolean;
  savedCount: number;
  isRefreshingCard: boolean;
  onExit: () => void;
  onToggleSpeech: () => void;
  onRefreshCard: () => void;
  onToggleSave: () => void;
  onOpenFlashcards: () => void;
  onOpenQuiz: () => void;
  onOpenSaved: () => void;
  onFetchAnalogy: (cardIdx: number, kind: ExpressionKind) => void;
}

export function ReelScreen({
  deck,
  currentCardIdx,
  onChangeCardIdx,
  isSpeaking,
  isSaved,
  savedCount,
  isRefreshingCard,
  onExit,
  onToggleSpeech,
  onRefreshCard,
  onToggleSave,
  onOpenFlashcards,
  onOpenQuiz,
  onOpenSaved,
  onFetchAnalogy,
}: ReelScreenProps) {
  const pagerRef = useRef<HTMLDivElement>(null);
  const [answeredCardQuiz, setAnsweredCardQuiz] = useState<Record<string, number>>({});

  useEffect(() => {
    setAnsweredCardQuiz({});
    if (pagerRef.current) {
      pagerRef.current.scrollTop = 0;
    }
  }, [deck.id]);

  useEffect(() => {
    const pager = pagerRef.current;
    if (!pager) return;
    let timer: number | undefined;
    const syncIdx = () => {
      const h = pager.clientHeight || 1;
      const idx = Math.round(pager.scrollTop / h);
      if (idx !== currentCardIdx && idx >= 0 && idx < deck.cards.length) {
        onChangeCardIdx(idx);
      }
    };
    const handleScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(syncIdx, 85);
    };
    pager.addEventListener('scroll', handleScroll);
    pager.addEventListener('scrollend', syncIdx);
    return () => {
      pager.removeEventListener('scroll', handleScroll);
      pager.removeEventListener('scrollend', syncIdx);
      window.clearTimeout(timer);
    };
  }, [currentCardIdx, deck.cards.length, onChangeCardIdx]);

  const scrollToCard = (idx: number) => {
    const pager = pagerRef.current;
    if (!pager) return;
    unlockSpeechAudio();
    pager.scrollTo({ top: idx * pager.clientHeight, behavior: 'smooth' });
  };

  const renderCard = (card: FlashCard, idx: number) => {
    const type = (card.type || 'EXPLAIN').toUpperCase();

    if (type === 'TITLE') {
      return (
        <article key={`${idx}-title`} className="reel-card">
          <div className="card-badge">
            {card.badgeLabel || 'TITLE REEL'} · {deck.readTimeMinutes || 3} MIN
          </div>
          <h2 className="card-headline">{card.title || deck.topicTitle}</h2>
          <p className="text-[15.5px] leading-[1.58] text-[var(--ink-muted)]">{card.body || ''}</p>
          <button
            type="button"
            className="font-mono-aura mt-6 self-start text-[11px] text-[var(--cyan)]"
            onClick={() => scrollToCard(Math.min(idx + 1, Math.max(deck.cards.length - 1, 0)))}
          >
            ↓ Swipe or scroll down for next card
          </button>
        </article>
      );
    }

    if (type === 'OVERVIEW') {
      const bullets = Array.isArray(card.bullets) ? card.bullets : [];
      return (
        <article key={`${idx}-overview`} className="reel-card">
          <div className="card-badge purple">{card.badgeLabel || 'BIG PICTURE'}</div>
          <h2 className="card-headline">{card.title || 'Overview'}</h2>
          <div className="mt-1.5 flex flex-col gap-2.5">
            {bullets.map((b, bi) => (
              <div key={bi} className="bullet-item">
                <h3 className="mb-1 text-[14px] font-semibold text-[var(--cyan)]">✦ {b.title}</h3>
                <p className="text-[13.5px] leading-[1.45] text-[var(--ink-muted)]">{b.detail}</p>
              </div>
            ))}
          </div>
        </article>
      );
    }

    if (type === 'ANALOGY') {
      const kind = (card.expressionKind || 'IDIOM').toUpperCase();
      return (
        <article key={`${idx}-analogy`} className="reel-card">
          <div className="card-badge amber">{card.badgeLabel || 'TRICKY CONCEPT DECODED'}</div>
          {card.hardConcept && (
            <div className="font-mono-aura mb-1.5 text-[11.5px] text-[var(--coral)]">
              CONCEPT: {card.hardConcept}
            </div>
          )}
          <h2 className="card-headline">{card.analogyTitle || card.title || 'Think of it like...'}</h2>
          <div className="wisdom-box">
            <div className="font-mono-aura mb-1.5 text-[10.5px] font-bold text-[var(--amber)]">
              DAILY {kind}
            </div>
            <div className="whitespace-pre-line text-[15px] font-semibold leading-[1.48] text-[var(--ink)]">
              {card.dailyExpression || ''}
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {(['IDIOM', 'COUPLET', 'PHRASE'] as ExpressionKind[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  className="wisdom-btn"
                  onClick={() => onFetchAnalogy(idx, k)}
                >
                  {k === 'IDIOM' ? 'Idiom' : k === 'COUPLET' ? 'Couplet' : 'Phrase'}
                </button>
              ))}
            </div>
          </div>
          <p className="text-[15.5px] leading-[1.58] text-[var(--ink-muted)]">{card.body || ''}</p>
        </article>
      );
    }

    if (type === 'TAKEAWAYS') {
      const takeaways = Array.isArray(card.takeaways) ? card.takeaways : [];
      return (
        <article key={`${idx}-takeaways`} className="reel-card">
          <div className="card-badge amber">{card.badgeLabel || 'GOLDEN TAKEAWAYS'}</div>
          <h2 className="card-headline">{card.title || 'Key Takeaways'}</h2>
          <div className="mt-1.5 flex flex-col gap-2.5">
            {takeaways.map((t, n) => (
              <div key={n} className="bullet-item">
                <h3 className="mb-1 text-[14px] font-semibold text-[var(--cyan)]">0{n + 1}</h3>
                <p className="text-[13.5px] leading-[1.45] text-[var(--ink-muted)]">{t}</p>
              </div>
            ))}
          </div>
        </article>
      );
    }

    if (type === 'QUIZ') {
      const questions = Array.isArray(card.questions) ? card.questions : [];
      const q = questions[0] || {
        question: card.title || '',
        options: ['Option A', 'Option B'],
        correctIndex: 0,
        explanation: '',
      };
      const options = Array.isArray(q.options) ? q.options : [];
      const quizKey = `${idx}:${q.question}`;
      const picked = answeredCardQuiz[quizKey];
      const hasAnswered = picked !== undefined;
      return (
        <article key={`${idx}-quiz`} className="reel-card">
          <div className="card-badge coral">{card.badgeLabel || 'QUICK QUIZ'}</div>
          <h2 className="card-headline">{card.title || 'Check Your Understanding'}</h2>
          <div className="mt-2">
            <div className="mb-2.5 text-[15.5px] font-semibold leading-[1.45]">{q.question}</div>
            {options.map((opt, oi) => {
              let cls = 'quiz-opt';
              if (hasAnswered) {
                if (oi === q.correctIndex) cls += ' correct';
                else if (oi === picked) cls += ' wrong';
              }
              return (
                <button
                  key={oi}
                  type="button"
                  className={cls}
                  disabled={hasAnswered}
                  onClick={() => setAnsweredCardQuiz((prev) => ({ ...prev, [quizKey]: oi }))}
                >
                  {opt}
                </button>
              );
            })}
            {hasAnswered && q.explanation && (
              <div className="mt-1 text-[13px] leading-[1.45] text-[var(--cyan-bright)]">
                {q.explanation}
              </div>
            )}
          </div>
        </article>
      );
    }

    const keyTerms = Array.isArray(card.keyTerms) ? card.keyTerms : [];
    return (
      <article key={`${idx}-explain`} className="reel-card">
        <div className="card-badge">{card.badgeLabel || 'CORE CONCEPT'}</div>
        <h2 className="card-headline">{card.title || ''}</h2>
        <p className="text-[15.5px] leading-[1.58] text-[var(--ink-muted)]">{card.body || ''}</p>
        {keyTerms.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-2">
            {keyTerms.map((term, ti) => (
              <span key={ti} className="term-chip">
                {term}
              </span>
            ))}
          </div>
        )}
      </article>
    );
  };

  return (
    <section className="screen" aria-label="Flashcard Reel">
      <div className="reel-desktop-layout">
        {/* Desktop Deck Outline & Controls Sidebar */}
        <aside className="reel-sidebar" aria-label="Deck outline and controls">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[rgba(51,45,92,0.65)]">
            <button
              type="button"
              className="create-new-pill h-10 text-[12.5px]"
              onClick={onExit}
            >
              ← Studio
            </button>
            <button
              type="button"
              className="mini-action-btn min-h-[38px]"
              aria-label={`Open Saved Decks (${savedCount})`}
              onClick={onOpenSaved}
            >
              Saved{savedCount > 0 ? ` (${Math.min(savedCount, 99)})` : ''}
            </button>
          </div>

          <div className="pt-4 pb-3">
            <h1 className="font-display text-[20px] font-bold leading-snug text-[var(--ink)]">
              {deck.topicTitle || 'Aura Deck'}
            </h1>
            <p className="font-mono-aura mt-1.5 text-[11.5px] text-[var(--ink-muted)] tabular-nums">
              {deck.cards.length} cards · {deck.readTimeMinutes || 3} min ·{' '}
              {deck.languageMode === 'HINGLISH' ? 'Hinglish' : 'English'}
            </p>
          </div>

          <nav className="flex-1 overflow-y-auto pr-1 flex flex-col gap-1.5" aria-label="Reel cards index">
            {deck.cards.map((c, i) => {
              const isActive = i === currentCardIdx;
              return (
                <button
                  key={`${i}-nav`}
                  type="button"
                  onClick={() => scrollToCard(i)}
                  className={`flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                    isActive
                      ? 'border-[var(--cyan)] bg-[rgba(0,245,212,0.1)] text-[var(--ink)]'
                      : 'border-transparent bg-[rgba(255,255,255,0.02)] text-[var(--ink-muted)] hover:border-[var(--outline)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span className="font-mono-aura mt-0.5 text-[11px] font-semibold text-[var(--cyan)] tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold leading-tight">
                      {c.title || c.analogyTitle || c.badgeLabel || `Card ${i + 1}`}
                    </span>
                    <span className="font-mono-aura mt-0.5 block text-[10.5px] text-[var(--ink-subtle)]">
                      {c.type || 'EXPLAIN'}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="pt-4 mt-3 border-t border-[rgba(51,45,92,0.65)] flex flex-col gap-2">
            <button
              type="button"
              className="btn-flashcards h-[44px] text-[13.5px]"
              onClick={onOpenFlashcards}
            >
              <span aria-hidden="true">🗂</span>
              <span>Flip Flashcards</span>
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                className="btn-quiz h-[42px] text-[13px]"
                onClick={onOpenQuiz}
              >
                <span aria-hidden="true">🎯</span>
                <span>Quiz</span>
              </button>
              <button
                type="button"
                className={`mini-action-btn h-[42px] rounded-[16px] ${
                  isSaved ? 'border-[var(--amber)] text-[var(--amber)]' : ''
                }`}
                onClick={onToggleSave}
              >
                {isSaved ? 'Saved' : 'Save Deck'}
              </button>
            </div>
          </div>
        </aside>

        <div className="reel-frame">
          <div className="reel-top-overlay">
            <button type="button" className="create-new-pill" onClick={onExit}>
              ＋ Create New
            </button>
            <div className="topic-pill">{deck.topicTitle || 'Aura Deck'}</div>
            <button
              type="button"
              className="icon-circle-btn"
              title="Saved Decks"
              aria-label={`Open Saved Decks (${savedCount})`}
              onClick={onOpenSaved}
            >
              🔖
              {savedCount > 0 && (
                <span className="badge-dot">{Math.min(savedCount, 99)}</span>
              )}
            </button>
          </div>

        <div
          ref={pagerRef}
          className="reel-pager"
          data-testid="reel-pager"
          tabIndex={0}
          aria-label="Flashcard reel cards"
          onPointerDown={() => unlockSpeechAudio()}
          onTouchStart={() => unlockSpeechAudio()}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' || e.key === 'PageDown') {
              e.preventDefault();
              scrollToCard(Math.min(currentCardIdx + 1, Math.max(deck.cards.length - 1, 0)));
            } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
              e.preventDefault();
              scrollToCard(Math.max(currentCardIdx - 1, 0));
            }
          }}
        >
          {deck.cards.map((card, i) => renderCard(card, i))}
        </div>

        <div className="reel-dots" aria-hidden="true">
          {deck.cards.map((_, i) => (
            <div key={i} className={`reel-dot ${i === currentCardIdx ? 'active' : ''}`} />
          ))}
        </div>

        <div className="reel-rail">
          <div className="flex flex-col items-center gap-1">
            <button
              type="button"
              className={`rail-btn ${isSpeaking ? 'active' : ''}`}
              title={
                deck.languageMode === 'HINGLISH'
                  ? "Bunty's voice (Hinglish)"
                  : "Adam's voice (English)"
              }
              aria-label={
                isSpeaking
                  ? 'Stop reading aloud'
                  : deck.languageMode === 'HINGLISH'
                  ? "Listen with Bunty's voice"
                  : "Listen with Adam's voice"
              }
              onClick={onToggleSpeech}
            >
              🔊
            </button>
            <span className="font-mono-aura text-[10px] text-[var(--ink-muted)]">
              {isSpeaking ? 'Stop' : deck.languageMode === 'HINGLISH' ? 'Bunty' : 'Listen'}
            </span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <button
              type="button"
              className="rail-btn"
              disabled={isRefreshingCard}
              aria-label="Refresh current card"
              onClick={onRefreshCard}
            >
              {isRefreshingCard ? <span className="spinner" /> : '↻'}
            </button>
            <span className="font-mono-aura text-[10px] text-[var(--ink-muted)]">Refresh</span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <button
              type="button"
              className={`rail-btn ${isSaved ? 'saved' : ''}`}
              aria-label={isSaved ? 'Remove from Saved Decks' : 'Save deck'}
              onClick={onToggleSave}
            >
              🔖
            </button>
            <span className="font-mono-aura text-[10px] text-[var(--ink-muted)]">
              {isSaved ? 'Saved' : 'Save'}
            </span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <button
              type="button"
              className="rail-btn border-[rgba(199,125,255,0.55)] text-[var(--purple-bright)]"
              aria-label="Open flip flashcards for this deck"
              onClick={onOpenFlashcards}
            >
              🗂
            </button>
            <span className="font-mono-aura text-[10px] text-[var(--ink-muted)]">Cards</span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <button
              type="button"
              className="rail-btn border-[rgba(0,245,212,0.55)] text-[var(--cyan)]"
              aria-label="Launch Quiz Mode"
              onClick={onOpenQuiz}
            >
              🎯
            </button>
            <span className="font-mono-aura text-[10px] text-[var(--ink-muted)]">Quiz</span>
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
