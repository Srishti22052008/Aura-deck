import type { QuizSession, QuizSummary } from '../types/aura';

interface QuizOverlayProps {
  isOpen: boolean;
  isLoading: boolean;
  error: string;
  topicFallback: string;
  difficultyLabel: string;
  requestedCount: number;
  languageLabel: string;
  session: QuizSession | null;
  quizIdx: number;
  answers: Record<number, number>;
  finished: boolean;
  summary: QuizSummary;
  onClose: () => void;
  onRetry: () => void;
  onSpeakQuestion: () => void;
  onSelectAnswer: (optionIdx: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onRetakeMissed: () => void;
  onRestartQuiz: () => void;
}

const LETTERS = ['A', 'B', 'C', 'D'];

export function QuizOverlay({
  isOpen,
  isLoading,
  error,
  topicFallback,
  difficultyLabel,
  requestedCount,
  languageLabel,
  session,
  quizIdx,
  answers,
  finished,
  summary,
  onClose,
  onRetry,
  onSpeakQuestion,
  onSelectAnswer,
  onPrev,
  onNext,
  onRetakeMissed,
  onRestartQuiz,
}: QuizOverlayProps) {
  if (!isOpen) return null;

  const total = session?.questions.length ?? requestedCount;
  const safeIdx = session ? Math.max(0, Math.min(quizIdx, session.questions.length - 1)) : 0;
  const currentQ = session?.questions[safeIdx];
  const selected = answers[safeIdx];
  const hasAnswered = selected !== undefined;
  const isCorrect = hasAnswered && currentQ && selected === currentQ.correctIndex;

  const progressPct = isLoading
    ? 12
    : finished
    ? 100
    : session
    ? Math.round(((safeIdx + 1) / session.questions.length) * 100)
    : 0;

  const headline =
    summary.accuracy >= 85
      ? 'Mastery Unlocked!'
      : summary.accuracy >= 60
      ? 'Solid Progress!'
      : 'Keep Sharpening!';

  return (
    <div className="overlay-screen" role="dialog" aria-modal="true" aria-label="Quiz Mode">
      <div className="quiz-stage">
        <div className="flex flex-col gap-2.5 border-b border-[rgba(51,45,92,0.65)] bg-[rgba(14,12,29,0.9)] px-4 pt-3.5 pb-2.5">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              className="icon-circle-btn h-10 w-10"
              aria-label="Back from Quiz Mode"
              onClick={onClose}
            >
              ←
            </button>
            <div className="min-w-0 flex-1">
              <div className="font-display truncate text-[15.5px] font-bold">
                {session?.topicTitle || topicFallback || 'Quiz Mode'}
              </div>
              <div className="font-mono-aura text-[11px] text-[var(--cyan)]">
                {session?.isRetakeWrongOnly
                  ? `Missed Focus · ${session.questions.length} Qs`
                  : `${session?.difficulty || difficultyLabel} · ${total} Qs`}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {summary.bestStreak >= 2 && (
                <span className="quiz-pill-badge streak">🔥 {summary.bestStreak}</span>
              )}
              <span className="quiz-pill-badge score">
                {summary.correct}/{total}
              </span>
              <button
                type="button"
                className="icon-circle-btn h-[38px] w-[38px]"
                aria-label="Read question aloud"
                onClick={onSpeakQuestion}
              >
                🔊
              </button>
            </div>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[rgba(51,45,92,0.65)]">
            <div
              className="h-full bg-gradient-to-r from-[var(--purple)] to-[var(--cyan)] transition-[width] duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto px-4 pt-4.5 pb-5.5">
          {isLoading ? (
            <div className="flex flex-1 flex-col items-center justify-center px-4 py-9 text-center">
              <div className="spinner mb-3.5 h-9 w-9 text-[var(--cyan)]" />
              <div className="font-display mb-1.5 text-[18px] font-bold">
                Crafting {requestedCount} {difficultyLabel} Questions...
              </div>
              <div className="max-w-[340px] text-[13px] text-[var(--ink-muted)]">
                Building distractors, concept tags, and instant explanations in {languageLabel}.
              </div>
            </div>
          ) : error ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-8 text-center">
              <div className="text-[32px]" aria-hidden="true">⚠</div>
              <div className="font-display text-[18px] font-bold">Could not create quiz</div>
              <div className="max-w-[360px] text-[13px] text-[var(--coral)]">{error}</div>
              <button
                type="button"
                className="btn-primary-grad h-11 w-auto rounded-[14px] px-5.5"
                onClick={onRetry}
              >
                Retry
              </button>
            </div>
          ) : finished && session ? (
            <>
              <div className="flex flex-col items-center gap-2.5 rounded-[22px] border border-[rgba(0,245,212,0.4)] bg-[rgba(19,17,38,0.92)] px-4 py-5 text-center">
                <div className="quiz-result-ring font-mono-aura">{summary.accuracy}%</div>
                <div className="font-display text-[22px] font-bold">{headline}</div>
                <div className="text-[13.5px] text-[var(--ink-muted)]">
                  {summary.correct} of {summary.total} correct · Best streak: {summary.bestStreak}
                </div>
                <div className="mt-1.5 flex flex-wrap justify-center gap-2">
                  {summary.wrongIndices.length > 0 && (
                    <button
                      type="button"
                      className="btn-primary-grad h-[42px] w-auto rounded-[14px] px-4 text-[13.5px]"
                      onClick={onRetakeMissed}
                    >
                      Retake {summary.wrongIndices.length} Missed
                    </button>
                  )}
                  <button
                    type="button"
                    className="mini-action-btn h-[42px] border-[var(--cyan)] px-4 text-[var(--cyan)]"
                    onClick={onRestartQuiz}
                  >
                    ↻ New Set
                  </button>
                  <button
                    type="button"
                    className="mini-action-btn h-[42px] px-4"
                    onClick={onClose}
                  >
                    Done
                  </button>
                </div>
              </div>

              <div className="font-mono-aura text-[11px] font-bold tracking-wider text-[var(--cyan)]">
                ANSWER REVIEW
              </div>

              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                {session.questions.map((q, i) => {
                  const picked = answers[i];
                  const ok = picked === q.correctIndex;
                  const yourAns = picked !== undefined ? q.options[picked] : 'Skipped';
                  return (
                    <div
                      key={i}
                      className={`flex flex-col gap-1.5 rounded-2xl border bg-[rgba(19,17,38,0.78)] px-4 py-3.5 ${
                        ok ? 'border-[rgba(46,196,182,0.55)]' : 'border-[rgba(255,94,126,0.55)]'
                      }`}
                    >
                      <div className="font-mono-aura flex items-center justify-between gap-2 text-[11px]">
                        <span className={`font-bold ${ok ? 'text-[var(--emerald)]' : 'text-[var(--coral)]'}`}>
                          Q{i + 1} · {ok ? 'CORRECT' : picked === undefined ? 'SKIPPED' : 'MISSED'}
                        </span>
                        {q.conceptTag && <span className="text-[var(--ink-muted)]">{q.conceptTag}</span>}
                      </div>
                      <div className="text-[14px] font-semibold leading-snug">{q.question}</div>
                      <div className="text-[12.5px] text-[var(--emerald)]">
                        Answer: {q.options[q.correctIndex]}
                      </div>
                      {!ok && (
                        <div className="text-[12px] text-[var(--coral)]">Your choice: {yourAns}</div>
                      )}
                      {q.explanation && (
                        <div className="text-[12.5px] leading-[1.45] text-[var(--ink-muted)]">
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            currentQ &&
            session && (
              <div className="grid flex-1 grid-cols-1 content-center gap-4 lg:grid-cols-[1.08fr_1fr] lg:items-start lg:gap-7 lg:py-4">
                <div className="flex flex-col gap-3">
                  <div className="rounded-[20px] border border-[var(--outline)] bg-[rgba(19,17,38,0.88)] p-5 lg:p-6">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-aura text-[11px] font-bold text-[var(--cyan)] tabular-nums">
                        QUESTION {safeIdx + 1} OF {session.questions.length}
                      </span>
                      {currentQ.conceptTag && (
                        <span className="quiz-pill-badge border-[rgba(199,125,255,0.45)] text-[var(--purple-bright)]">
                          {currentQ.conceptTag}
                        </span>
                      )}
                    </div>
                    <div className="font-display mt-3 text-[19px] leading-[1.38] lg:text-[24px]">
                      {currentQ.question}
                    </div>
                  </div>

                  {hasAnswered && (
                    <div
                      className={`rounded-2xl border bg-[rgba(19,17,38,0.92)] p-4 text-[13.5px] leading-relaxed text-[var(--ink-muted)] ${
                        isCorrect ? 'border-[rgba(0,245,212,0.4)]' : 'border-[rgba(255,94,126,0.5)]'
                      }`}
                    >
                      <div
                        className={`font-mono-aura mb-1 text-[11px] font-bold ${
                          isCorrect ? 'text-[var(--emerald)]' : 'text-[var(--coral)]'
                        }`}
                      >
                        {isCorrect ? 'SPOT ON! ✓' : 'NOT QUITE — REVIEW'}
                      </div>
                      <div>{currentQ.explanation || 'Review this concept to lock it in.'}</div>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-2.5">
                  {currentQ.options.map((opt, oi) => {
                    let cls = 'quiz-option-row';
                    if (hasAnswered) {
                      if (oi === currentQ.correctIndex) cls += ' correct';
                      else if (oi === selected) cls += ' wrong';
                    }
                    return (
                      <button
                        key={oi}
                        type="button"
                        className={cls}
                        disabled={hasAnswered}
                        onClick={() => onSelectAnswer(oi)}
                      >
                        <span className="quiz-letter-badge">{LETTERS[oi] || oi + 1}</span>
                        <span className="flex-1">{opt}</span>
                        {hasAnswered && oi === currentQ.correctIndex && (
                          <span className="font-bold text-[var(--emerald)]">✓</span>
                        )}
                        {hasAnswered && oi === selected && oi !== currentQ.correctIndex && (
                          <span className="font-bold text-[var(--coral)]">✕</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )
          )}
        </div>

        {!isLoading && !error && !finished && session && (
          <div className="flex items-center justify-between gap-2.5 border-t border-[rgba(51,45,92,0.65)] bg-[rgba(14,12,29,0.96)] px-4 pt-3 pb-4">
            <button
              type="button"
              className="mini-action-btn min-h-[42px] px-3.5"
              disabled={safeIdx === 0}
              onClick={onPrev}
            >
              ← Prev
            </button>
            <div className="flex items-center gap-2">
              {!hasAnswered && safeIdx < session.questions.length - 1 && (
                <button
                  type="button"
                  className="mini-action-btn min-h-[42px] px-3.5"
                  onClick={onNext}
                >
                  Skip
                </button>
              )}
              <button
                type="button"
                className="btn-primary-grad h-[42px] w-auto rounded-[14px] px-4.5 text-[13.5px]"
                onClick={onNext}
              >
                {safeIdx === session.questions.length - 1 ? 'Finish Quiz →' : 'Next →'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
