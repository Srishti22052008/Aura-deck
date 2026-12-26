import { useRef, type ChangeEvent } from 'react';
import type {
  InputMode,
  LanguageMode,
  QuizDifficultyOption,
  SyllabusAttachment,
} from '../types/aura';
import {
  FLASHCARD_COUNTS,
  getLanguageSubtitle,
  QUICK_SPARKS,
  QUIZ_COUNTS,
  QUIZ_DIFFICULTIES,
} from '../utils/auraLogic';

interface ComposerScreenProps {
  inputMode: InputMode;
  onChangeInputMode: (mode: InputMode) => void;
  language: LanguageMode;
  onChangeLanguage: (lang: LanguageMode) => void;
  promptText: string;
  onChangePromptText: (text: string) => void;
  syllabus: SyllabusAttachment | null;
  onAttachSyllabus: (file: File | null) => void;
  onClearSyllabus: () => void;
  syllabusFocus: string;
  onChangeSyllabusFocus: (text: string) => void;
  quizDifficulty: QuizDifficultyOption;
  onChangeQuizDifficulty: (diff: QuizDifficultyOption) => void;
  quizCount: number;
  onChangeQuizCount: (count: number) => void;
  flashcardCount: number;
  onChangeFlashcardCount: (count: number) => void;
  composerError: string;
  isGeneratingDeck: boolean;
  savedCount: number;
  onGenerateReel: () => void;
  onOpenSampleReel: () => void;
  onOpenFlashcards: () => void;
  onOpenSampleFlashcards: () => void;
  onOpenQuiz: () => void;
  onOpenStudio: () => void;
  onOpenSaved: () => void;
}

export function ComposerScreen({
  inputMode,
  onChangeInputMode,
  language,
  onChangeLanguage,
  promptText,
  onChangePromptText,
  syllabus,
  onAttachSyllabus,
  onClearSyllabus,
  syllabusFocus,
  onChangeSyllabusFocus,
  quizDifficulty,
  onChangeQuizDifficulty,
  quizCount,
  onChangeQuizCount,
  flashcardCount,
  onChangeFlashcardCount,
  composerError,
  isGeneratingDeck,
  savedCount,
  onGenerateReel,
  onOpenSampleReel,
  onOpenFlashcards,
  onOpenSampleFlashcards,
  onOpenQuiz,
  onOpenStudio,
  onOpenSaved,
}: ComposerScreenProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const triggerFilePick = (accept: string) => {
    if (!fileInputRef.current) return;
    fileInputRef.current.accept = accept;
    fileInputRef.current.value = '';
    fileInputRef.current.click();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    onAttachSyllabus(file);
  };

  return (
    <section className="screen" aria-label="Aura Deck Composer">
      {/* Desktop Top Navigation Bar */}
      <header className="desktop-header">
        <div className="desktop-header-inner">
          <div className="flex shrink-0 items-center gap-3 whitespace-nowrap">
            <div className="brand-logo h-9 w-9 rounded-[11px]" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 28 28" fill="none">
                <rect x="4" y="4" width="20" height="20" rx="6" stroke="#00F5D4" strokeWidth="2.2" />
                <path
                  d="M14 7L15.9 12.1L21 14L15.9 15.9L14 21L12.1 15.9L7 14L12.1 12.1L14 7Z"
                  fill="url(#deskLogoGrad)"
                />
                <defs>
                  <linearGradient id="deskLogoGrad" x1="7" y1="7" x2="21" y2="21">
                    <stop stopColor="#9D4EDD" />
                    <stop offset="1" stopColor="#00F5D4" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <span className="font-display text-[19px] font-bold tracking-tight text-[var(--ink)]">
              Aura Deck
            </span>
          </div>

          <nav className="flex items-center gap-7" aria-label="Primary navigation">
            <button
              type="button"
              className="desktop-nav-link active"
              onClick={() => onChangeInputMode('TEXT')}
            >
              Composer
            </button>
            <button
              type="button"
              className="desktop-nav-link"
              onClick={onOpenSampleReel}
            >
              Sample Reel
            </button>
            <button
              type="button"
              className="desktop-nav-link"
              onClick={onOpenSampleFlashcards}
            >
              Flip Flashcards
            </button>
            <button
              type="button"
              className="desktop-nav-link"
              onClick={onOpenStudio}
            >
              Comic Studio
            </button>
          </nav>

          <div className="flex shrink-0 items-center">
            <button
              type="button"
              className="mini-action-btn min-h-[40px] border-[rgba(0,245,212,0.5)] px-4 text-[13px] text-[var(--cyan)]"
              onClick={onOpenSaved}
            >
              Saved Decks{savedCount > 0 ? ` (${Math.min(savedCount, 99)})` : ''}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Top Bar */}
      <header className="top-bar">
        <div className="segmented-pill" role="tablist" aria-label="Input mode">
          <button
            type="button"
            role="tab"
            aria-selected={inputMode === 'TEXT'}
            className={`pill-tab ${inputMode === 'TEXT' ? 'active' : ''}`}
            onClick={() => onChangeInputMode('TEXT')}
          >
            <span aria-hidden="true">✎</span>
            <span>Text Prompt</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={inputMode === 'SYLLABUS'}
            className={`pill-tab ${inputMode === 'SYLLABUS' ? 'active' : ''}`}
            onClick={() => onChangeInputMode('SYLLABUS')}
          >
            <span aria-hidden="true">📄</span>
            <span>Syllabus</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className="icon-circle-btn cyan-ring"
            title="AI Comic Studio"
            aria-label="Open AI Comic Studio"
            onClick={onOpenStudio}
          >
            ✦
          </button>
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
      </header>

      <main className="composer-scroll">
        <div className="composer-grid">
          {/* Left Zone: Primary Topic & Syllabus Input Workspace */}
          <div className="flex min-w-0 flex-col">
            {/* Mobile Brand Intro */}
            <div className="mb-3 flex items-center gap-3 lg:hidden">
              <div className="brand-logo" aria-hidden="true">
                <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                  <rect x="4" y="4" width="20" height="20" rx="6" stroke="#00F5D4" strokeWidth="2" />
                  <path
                    d="M14 7L15.9 12.1L21 14L15.9 15.9L14 21L12.1 15.9L7 14L12.1 12.1L14 7Z"
                    fill="url(#logoGrad)"
                  />
                  <defs>
                    <linearGradient id="logoGrad" x1="7" y1="7" x2="21" y2="21">
                      <stop stopColor="#9D4EDD" />
                      <stop offset="1" stopColor="#00F5D4" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              <div>
                <div className="font-display text-[17px] font-bold">Aura Deck</div>
                <div className="font-mono-aura text-[11px] text-[var(--cyan)]">
                  Turn any topic or syllabus into an AI Flashcard Reel
                </div>
              </div>
            </div>

            <h1 className="hero-title">
              {inputMode === 'TEXT' ? 'What are we mastering next?' : 'Snap or Upload Your Syllabus'}
            </h1>
            <p className="mb-5 max-w-[60ch] text-[14px] leading-relaxed text-[var(--ink-muted)] lg:text-[16px]">
              {inputMode === 'TEXT'
                ? 'Paste lecture notes, syllabus bullets, or any concept to generate narrated Reels, 3D flip flashcards, quizzes, or educational comics.'
                : 'Upload a textbook page, lecture slide, or PDF syllabus—Vision AI extracts the core concepts into structured study materials.'}
            </p>

            {/* Desktop Input Mode Switcher */}
            <div className="mb-4 hidden lg:flex items-center justify-between gap-4">
              <div className="segmented-pill max-w-[320px]" role="tablist" aria-label="Input mode desktop">
                <button
                  type="button"
                  role="tab"
                  aria-selected={inputMode === 'TEXT'}
                  className={`pill-tab ${inputMode === 'TEXT' ? 'active' : ''}`}
                  onClick={() => onChangeInputMode('TEXT')}
                >
                  <span>Text Prompt</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={inputMode === 'SYLLABUS'}
                  className={`pill-tab ${inputMode === 'SYLLABUS' ? 'active' : ''}`}
                  onClick={() => onChangeInputMode('SYLLABUS')}
                >
                  <span>Syllabus Upload</span>
                </button>
              </div>

              <div className="flex items-center gap-4 text-[13px]">
                <button
                  type="button"
                  className="font-medium text-[var(--cyan)] underline-offset-4 hover:underline whitespace-nowrap"
                  onClick={onOpenSampleReel}
                >
                  Preview Sample Reel →
                </button>
                <button
                  type="button"
                  className="font-medium text-[var(--purple-bright)] underline-offset-4 hover:underline whitespace-nowrap"
                  onClick={onOpenSampleFlashcards}
                >
                  Sample cards →
                </button>
              </div>
            </div>

            {inputMode === 'TEXT' ? (
              <div>
                <label htmlFor="promptInput" className="sr-only">
                  Topic or study notes
                </label>
                <textarea
                  id="promptInput"
                  className="prompt-box"
                  placeholder="e.g., Quantum Entanglement, Krebs Cycle steps, Transformer Self-Attention..."
                  value={promptText}
                  onChange={(e) => onChangePromptText(e.target.value)}
                />
                <div className="mt-4 mb-2.5 flex items-center justify-between gap-2">
                  <span className="font-mono-aura text-[11px] font-bold tracking-wider text-[var(--cyan)]">
                    QUICK SPARKS
                  </span>
                  <button
                    type="button"
                    className="mini-action-btn text-[var(--cyan)] lg:hidden"
                    onClick={onOpenSampleReel}
                  >
                    Preview Sample Reel →
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {QUICK_SPARKS.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      className="spark-chip"
                      onClick={() => onChangePromptText(topic)}
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <div className="dropzone">
                  {!syllabus ? (
                    <div>
                      <div className="dropzone-icon" aria-hidden="true">⬆</div>
                      <div className="font-display mb-1 text-[17px] font-bold lg:text-[20px]">
                        Snap or Upload Syllabus
                      </div>
                      <div className="text-[13px] text-[var(--ink-muted)] lg:text-[14px]">
                        Supports JPG, PNG, WebP, TXT, or PDF files (up to 15 MB)
                      </div>
                      <div className="mt-4 flex justify-center gap-3">
                        <button
                          type="button"
                          className="attach-btn min-w-[140px] lg:flex-none lg:px-5"
                          onClick={() => triggerFilePick('image/*')}
                        >
                          <span aria-hidden="true">📷</span>
                          <span>Photo</span>
                        </button>
                        <button
                          type="button"
                          className="attach-btn min-w-[140px] lg:flex-none lg:px-5"
                          onClick={() => triggerFilePick('.pdf,.txt,.md,application/pdf,text/plain')}
                        >
                          <span aria-hidden="true">📑</span>
                          <span>PDF / Text</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex w-full max-w-[520px] items-center gap-3 text-left">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[rgba(255,94,126,0.2)]">
                        {syllabus.previewUrl ? (
                          <img
                            src={syllabus.previewUrl}
                            alt={syllabus.name}
                            className="h-full w-full rounded-xl object-cover"
                          />
                        ) : (
                          <span className="text-[26px]" aria-hidden="true">📑</span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[14px] font-bold">{syllabus.name}</div>
                        <div className="font-mono-aura mt-0.5 text-[11px] text-[var(--cyan)]">
                          {syllabus.mimeType}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="mini-action-btn"
                        aria-label={`Remove ${syllabus.name}`}
                        onClick={onClearSyllabus}
                      >
                        ✕
                      </button>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    aria-label="Upload syllabus file"
                    onChange={handleFileChange}
                  />
                </div>

                <label htmlFor="syllabusFocusInput" className="sr-only">
                  Optional syllabus focus
                </label>
                <input
                  id="syllabusFocusInput"
                  type="text"
                  className="compact-input h-[48px] w-full"
                  placeholder="Optional focus (e.g., focus on exam definitions or Unit 3)..."
                  value={syllabusFocus}
                  onChange={(e) => onChangeSyllabusFocus(e.target.value)}
                />
              </div>
            )}

            {composerError && (
              <div
                role="alert"
                className="mt-4 rounded-2xl border border-[rgba(255,94,126,0.48)] bg-[rgba(255,94,126,0.14)] px-4 py-3 text-[13.5px] leading-snug text-[var(--coral)]"
              >
                {composerError}
              </div>
            )}

            {/* Quiet Desktop Capabilities Strip */}
            <div className="mt-8 hidden border-t border-[rgba(51,45,92,0.55)] pt-5 text-[13px] text-[var(--ink-subtle)] lg:flex lg:flex-wrap lg:items-center lg:gap-x-3 lg:gap-y-1">
              <span>Narrated Reels (Adam &amp; Bunty voices)</span>
              <span aria-hidden="true">·</span>
              <span>3D Flip Flashcards with mastery tracking</span>
              <span aria-hidden="true">·</span>
              <span>Adaptive Multiple-Choice Quizzes</span>
              <span aria-hidden="true">·</span>
              <span>Cloudflare Workers AI Comic Strips</span>
            </div>
          </div>

          {/* Right Zone: Study Launchpad Panel */}
          <aside className="studio-sidebar-panel" aria-label="Study modes and configuration">
            {/* Language Selection */}
            <div className={`lang-card mb-0 ${language === 'HINGLISH' ? 'hinglish' : ''}`}>
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="text-lg shrink-0" aria-hidden="true">🔊</span>
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold">Language</div>
                  <div
                    className={`font-mono-aura text-[11px] leading-tight ${
                      language === 'HINGLISH' ? 'text-[var(--amber)]' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {language === 'HINGLISH' ? 'Bunty voice · Hinglish' : 'Adam voice · English'}
                  </div>
                </div>
              </div>
              <span className="sr-only">{getLanguageSubtitle(language)}</span>
              <div className="lang-toggle" role="group" aria-label="Language selection">
                <button
                  type="button"
                  className={`lang-pill ${language === 'ENGLISH' ? 'active-en' : ''}`}
                  aria-pressed={language === 'ENGLISH'}
                  onClick={() => onChangeLanguage('ENGLISH')}
                >
                  English
                </button>
                <button
                  type="button"
                  className={`lang-pill ${language === 'HINGLISH' ? 'active-hi' : ''}`}
                  aria-pressed={language === 'HINGLISH'}
                  onClick={() => onChangeLanguage('HINGLISH')}
                >
                  Hinglish
                </button>
              </div>
            </div>

            {/* Primary CTA */}
            <button
              type="button"
              className="btn-primary-grad"
              disabled={isGeneratingDeck}
              onClick={onGenerateReel}
            >
              {isGeneratingDeck ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  <span>Synthesizing Reel...</span>
                </>
              ) : (
                <>
                  <span aria-hidden="true">✦</span>
                  <span>Generate Reel</span>
                </>
              )}
            </button>

            <div className="border-t border-[rgba(51,45,92,0.65)] pt-3 lg:pt-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-semibold text-[var(--ink-muted)]">
                  Flip Flashcards
                </span>
                <button
                  type="button"
                  className="text-[12px] font-medium text-[var(--cyan)] underline-offset-2 hover:underline"
                  onClick={onOpenSampleFlashcards}
                >
                  Sample cards →
                </button>
              </div>
              <button type="button" className="btn-flashcards" onClick={onOpenFlashcards}>
                <span aria-hidden="true">🗂</span>
                <span>Flashcards · {flashcardCount} flip cards</span>
              </button>
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Flashcard count">
                <span className="font-mono-aura text-[10.5px] text-[var(--ink-subtle)] mr-1">
                  Cards:
                </span>
                {FLASHCARD_COUNTS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`quiz-chip ${flashcardCount === n ? 'active-purple' : ''}`}
                    aria-pressed={flashcardCount === n}
                    onClick={() => onChangeFlashcardCount(n)}
                  >
                    {n} Cards
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-[rgba(51,45,92,0.65)] pt-3 lg:pt-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-semibold text-[var(--ink-muted)]">
                  Quiz Mode
                </span>
                <span className="truncate text-[11.5px] text-[var(--amber)]">
                  {quizDifficulty.subtitle}
                </span>
              </div>
              <button type="button" className="btn-quiz" onClick={onOpenQuiz}>
                <span aria-hidden="true">🎯</span>
                <span>
                  Quiz Mode · {quizCount} Qs ({quizDifficulty.label})
                </span>
              </button>
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Quiz difficulty">
                <span className="font-mono-aura text-[10.5px] text-[var(--ink-subtle)] mr-1">
                  Level:
                </span>
                {QUIZ_DIFFICULTIES.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    className={`quiz-chip ${quizDifficulty.id === d.id ? 'active' : ''}`}
                    aria-pressed={quizDifficulty.id === d.id}
                    onClick={() => onChangeQuizDifficulty(d)}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Quiz length">
                <span className="font-mono-aura text-[10.5px] text-[var(--ink-subtle)] mr-1">
                  Length:
                </span>
                {QUIZ_COUNTS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`quiz-chip ${quizCount === n ? 'active-purple' : ''}`}
                    aria-pressed={quizCount === n}
                    onClick={() => onChangeQuizCount(n)}
                  >
                    {n} Qs
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-[rgba(51,45,92,0.65)] pt-3 lg:pt-4">
              <button type="button" className="btn-studio" onClick={onOpenStudio}>
                <span aria-hidden="true">✦</span>
                <span>Open AI Comic Studio</span>
              </button>
            </div>

            <p className="font-mono-aura mt-0.5 text-center text-[11px] text-[var(--ink-subtle)] lg:hidden">
              Reels, Flip Flashcards &amp; Quiz Mode · Works with any topic or syllabus
            </p>
          </aside>
        </div>
      </main>
    </section>
  );
}
