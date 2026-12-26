import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ComposerScreen } from './components/ComposerScreen';
import { ComicStudioOverlay } from './components/ComicStudioOverlay';
import { QuizOverlay } from './components/QuizOverlay';
import { ReelScreen } from './components/ReelScreen';
import { SavedDecksModal } from './components/SavedDecksModal';
import {
  fetchCardAnalogy,
  generateQuizSession,
  generateReelDeck,
  refreshFlashCard,
} from './services/api';
import type {
  Deck,
  ExpressionKind,
  ComicModelOption,
  InputMode,
  LanguageMode,
  QuizDifficultyOption,
  QuizRequest,
  QuizSession,
  SyllabusAttachment,
} from './types/aura';
import {
  buildCardSpeechText,
  buildQuizSpeechText,
  computeQuizSummary,
  CURATED_WISDOM,
  DEMO_DECK,
  COMIC_MODEL_OPTIONS,
  loadSavedDecksFromStorage,
  QUIZ_DIFFICULTIES,
  shouldAutoSpeakOnCardChange,
  STORAGE_KEY_DECKS,
} from './utils/auraLogic';
import { isSpeaking, speakText, stopSpeech, unlockSpeechAudio } from './utils/speech';

export default function App() {
  const [inputMode, setInputMode] = useState<InputMode>('TEXT');
  const [language, setLanguage] = useState<LanguageMode>('ENGLISH');
  const [promptText, setPromptText] = useState('');
  const [syllabus, setSyllabus] = useState<SyllabusAttachment | null>(null);
  const [syllabusFocus, setSyllabusFocus] = useState('');
  const [quizDifficulty, setQuizDifficulty] = useState<QuizDifficultyOption>(QUIZ_DIFFICULTIES[1]);
  const [quizCount, setQuizCount] = useState<number>(5);
  const [selectedComicModel, setSelectedComicModel] = useState<ComicModelOption>(COMIC_MODEL_OPTIONS[0]);

  const [composerError, setComposerError] = useState('');
  const [isGeneratingDeck, setIsGeneratingDeck] = useState(false);

  const [activeDeck, setActiveDeck] = useState<Deck | null>(() => {
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('autostart') === '1') {
      return DEMO_DECK;
    }
    return null;
  });
  const [currentCardIdx, setCurrentCardIdx] = useState(0);
  const [isRefreshingCard, setIsRefreshingCard] = useState(false);
  const [speakingActive, setSpeakingActive] = useState(false);

  const [savedDecks, setSavedDecks] = useState<Deck[]>(() => loadSavedDecksFromStorage());
  const [savedModalOpen, setSavedModalOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);

  const [quizOpen, setQuizOpen] = useState(false);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizError, setQuizError] = useState('');
  const [quizSession, setQuizSession] = useState<QuizSession | null>(null);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizFinished, setQuizFinished] = useState(false);
  const [lastQuizReq, setLastQuizReq] = useState<QuizRequest | null>(null);

  const [toastMsg, setToastMsg] = useState('');
  const toastTimerRef = useRef<number | undefined>(undefined);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(''), 3200);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_DECKS, JSON.stringify(savedDecks));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedDecks]);

  const speakCardAtIndex = useCallback(
    (deck: Deck, idx: number) => {
      const card = deck.cards[idx];
      if (!card) return;
      const text = buildCardSpeechText(card);
      if (!text) return;
      setSpeakingActive(true);
      speakText(text, () => setSpeakingActive(false), deck.languageMode || language);
    },
    [language]
  );

  const openDeckInReel = useCallback(
    (deck: Deck, autoSpeak = true) => {
      unlockSpeechAudio();
      setActiveDeck(deck);
      setCurrentCardIdx(0);
      if (autoSpeak) {
        speakCardAtIndex(deck, 0);
      }
    },
    [speakCardAtIndex]
  );

  const handleExitReel = () => {
    stopSpeech();
    setSpeakingActive(false);
    setActiveDeck(null);
  };

  const handleCardIdxChange = useCallback(
    (idx: number) => {
      if (!activeDeck || !shouldAutoSpeakOnCardChange(currentCardIdx, idx, activeDeck.cards.length)) {
        return;
      }
      setCurrentCardIdx(idx);
      speakCardAtIndex(activeDeck, idx);
    },
    [activeDeck, currentCardIdx, speakCardAtIndex]
  );

  const handleToggleSpeech = () => {
    if (!activeDeck) return;
    unlockSpeechAudio();
    if (speakingActive || isSpeaking()) {
      stopSpeech();
      setSpeakingActive(false);
    } else {
      speakCardAtIndex(activeDeck, currentCardIdx);
    }
  };

  const handleAttachSyllabus = (file: File | null) => {
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      showToast('File too large — please keep syllabus attachments under 15 MB.');
      return;
    }
    const mime = file.type || (file.name.endsWith('.pdf') ? 'application/pdf' : 'text/plain');
    const reader = new FileReader();
    if (mime.startsWith('text/')) {
      reader.onload = () => {
        setSyllabus({
          name: file.name,
          mimeType: mime,
          textContent: String(reader.result || '').slice(0, 120000),
        });
      };
      reader.readAsText(file);
    } else {
      reader.onload = () => {
        const dataUrl = String(reader.result || '');
        const base64Data = dataUrl.split(',')[1] || '';
        setSyllabus({
          name: file.name,
          mimeType: mime,
          base64Data,
          previewUrl: mime.startsWith('image/') ? dataUrl : null,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateReel = async () => {
    if (isGeneratingDeck) return;
    setComposerError('');
    if (inputMode === 'TEXT' && !promptText.trim()) {
      showToast('Enter a topic or paste study notes first.');
      return;
    }
    if (inputMode === 'SYLLABUS' && !syllabus) {
      showToast('Attach a syllabus photo, PDF, or text file first.');
      return;
    }

    unlockSpeechAudio();
    setIsGeneratingDeck(true);
    try {
      const deck = await generateReelDeck({
        inputMode,
        promptText: promptText.trim(),
        syllabus,
        focus: syllabusFocus.trim(),
        language,
      });
      openDeckInReel(deck, true);
    } catch (err) {
      setComposerError(err instanceof Error ? err.message : 'Failed to generate Reel.');
    } finally {
      setIsGeneratingDeck(false);
    }
  };

  const handleRefreshCurrentCard = async () => {
    if (!activeDeck || isRefreshingCard) return;
    const targetIdx = currentCardIdx;
    const card = activeDeck.cards[targetIdx];
    if (!card) return;
    setIsRefreshingCard(true);
    showToast('Refreshing card...');
    try {
      const refreshed = await refreshFlashCard({
        card,
        topicTitle: activeDeck.topicTitle,
        language: activeDeck.languageMode || language,
      });
      const updatedCard = { ...card, ...refreshed, type: card.type };
      setActiveDeck((prev) => {
        if (!prev || !prev.cards[targetIdx]) return prev;
        const nextCards = [...prev.cards];
        nextCards[targetIdx] = updatedCard;
        return { ...prev, cards: nextCards };
      });
      const refreshedText = buildCardSpeechText(updatedCard);
      if (refreshedText) {
        setSpeakingActive(true);
        speakText(
          refreshedText,
          () => setSpeakingActive(false),
          activeDeck.languageMode || language
        );
      }
      showToast(`Card ${targetIdx + 1} refreshed!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to refresh card.');
    } finally {
      setIsRefreshingCard(false);
    }
  };

  const handleFetchAnalogy = async (cardIdx: number, kind: ExpressionKind) => {
    if (!activeDeck) return;
    const card = activeDeck.cards[cardIdx];
    if (!card) return;
    const concept = card.hardConcept || card.title || activeDeck.topicTitle;
    const lang = activeDeck.languageMode || language;
    showToast(`Fetching ${kind.toLowerCase()} in ${lang}...`);
    try {
      const res = await fetchCardAnalogy({
        kind,
        concept,
        topicTitle: activeDeck.topicTitle,
        language: lang,
      });
      setActiveDeck((prev) => {
        if (!prev) return prev;
        const nextCards = [...prev.cards];
        nextCards[cardIdx] = {
          ...card,
          expressionKind: kind,
          dailyExpression: res.dailyExpression || card.dailyExpression,
          analogyTitle: res.analogyTitle || card.analogyTitle,
          body: res.explanation || card.body,
        };
        return { ...prev, cards: nextCards };
      });
    } catch {
      const list = CURATED_WISDOM[lang]?.[kind] || CURATED_WISDOM.ENGLISH.IDIOM;
      const pick = list[Math.floor(Math.random() * list.length)];
      setActiveDeck((prev) => {
        if (!prev) return prev;
        const nextCards = [...prev.cards];
        nextCards[cardIdx] = {
          ...card,
          expressionKind: kind,
          dailyExpression: pick.expression,
          analogyTitle: pick.analogyTitle,
          body: pick.explanation,
        };
        return { ...prev, cards: nextCards };
      });
    }
  };

  const isSaved = Boolean(activeDeck && savedDecks.some((d) => d.id === activeDeck.id));

  const handleToggleSaveDeck = () => {
    if (!activeDeck) return;
    if (isSaved) {
      setSavedDecks((prev) => prev.filter((d) => d.id !== activeDeck.id));
      showToast('Removed from Saved Decks.');
    } else {
      setSavedDecks((prev) => [{ ...activeDeck, savedAt: Date.now() }, ...prev]);
      showToast('Deck saved locally!');
    }
  };

  const startQuizGeneration = async (req: QuizRequest) => {
    setLastQuizReq(req);
    setQuizSession(null);
    setQuizIdx(0);
    setQuizAnswers({});
    setQuizFinished(false);
    setQuizError('');
    setQuizLoading(true);
    setQuizOpen(true);

    try {
      const res = await generateQuizSession({
        mode: req.mode,
        topic: req.topic,
        syllabus: req.syllabus,
        focus: req.focus,
        deck: req.deck,
        difficulty: quizDifficulty,
        count: quizCount,
        language,
      });
      setQuizSession({
        topicTitle: res.topicTitle,
        sourceSummary: res.sourceSummary,
        difficulty: quizDifficulty.label,
        questions: res.questions,
        isRetakeWrongOnly: false,
      });
    } catch (err) {
      setQuizError(err instanceof Error ? err.message : 'Could not create quiz.');
    } finally {
      setQuizLoading(false);
    }
  };

  const handleOpenQuizFromComposer = () => {
    const useSyllabus = inputMode === 'SYLLABUS' && syllabus;
    if (!useSyllabus && !promptText.trim()) {
      showToast('Enter a topic or attach syllabus content first.');
      return;
    }
    startQuizGeneration({
      mode: useSyllabus ? 'SYLLABUS' : 'TEXT',
      topic: promptText.trim() || (useSyllabus ? syllabus.name : 'Study Quiz'),
      syllabus: useSyllabus ? syllabus : null,
      focus: syllabusFocus.trim(),
      deck: null,
    });
  };

  const handleOpenQuizFromDeck = () => {
    if (!activeDeck) return;
    stopSpeech();
    setSpeakingActive(false);
    startQuizGeneration({
      mode: 'DECK',
      topic: activeDeck.topicTitle || 'Deck Quiz',
      syllabus: null,
      focus: '',
      deck: activeDeck,
    });
  };

  const quizSummary = useMemo(
    () => computeQuizSummary(quizSession?.questions || [], quizAnswers),
    [quizSession, quizAnswers]
  );

  const handleSpeakQuizQuestion = () => {
    const q = quizSession?.questions[quizIdx];
    const text = buildQuizSpeechText(q);
    const quizLang = lastQuizReq?.deck?.languageMode || language;
    if (text) speakText(text, undefined, quizLang);
  };

  const handleRetakeMissed = () => {
    if (!quizSession || quizSummary.wrongIndices.length === 0) return;
    const missed = quizSummary.wrongIndices.map((i) => quizSession.questions[i]).filter(Boolean);
    setQuizSession({
      ...quizSession,
      questions: missed,
      isRetakeWrongOnly: true,
    });
    setQuizIdx(0);
    setQuizAnswers({});
    setQuizFinished(false);
  };

  return (
    <>
      <div className="ambient-bg" aria-hidden="true">
        <div className="orb orb-purple" />
        <div className="orb orb-cyan" />
      </div>

      <div className="app-shell">
        {!activeDeck ? (
          <ComposerScreen
            inputMode={inputMode}
            onChangeInputMode={setInputMode}
            language={language}
            onChangeLanguage={setLanguage}
            promptText={promptText}
            onChangePromptText={setPromptText}
            syllabus={syllabus}
            onAttachSyllabus={handleAttachSyllabus}
            onClearSyllabus={() => setSyllabus(null)}
            syllabusFocus={syllabusFocus}
            onChangeSyllabusFocus={setSyllabusFocus}
            quizDifficulty={quizDifficulty}
            onChangeQuizDifficulty={setQuizDifficulty}
            quizCount={quizCount}
            onChangeQuizCount={setQuizCount}
            composerError={composerError}
            isGeneratingDeck={isGeneratingDeck}
            savedCount={savedDecks.length}
            onGenerateReel={handleGenerateReel}
            onOpenSampleReel={() => openDeckInReel(DEMO_DECK, true)}
            onOpenQuiz={handleOpenQuizFromComposer}
            onOpenStudio={() => setStudioOpen(true)}
            onOpenSaved={() => setSavedModalOpen(true)}
          />
        ) : (
          <ReelScreen
            deck={activeDeck}
            currentCardIdx={currentCardIdx}
            onChangeCardIdx={handleCardIdxChange}
            isSpeaking={speakingActive}
            isSaved={isSaved}
            savedCount={savedDecks.length}
            isRefreshingCard={isRefreshingCard}
            onExit={handleExitReel}
            onToggleSpeech={handleToggleSpeech}
            onRefreshCard={handleRefreshCurrentCard}
            onToggleSave={handleToggleSaveDeck}
            onOpenQuiz={handleOpenQuizFromDeck}
            onOpenSaved={() => setSavedModalOpen(true)}
            onFetchAnalogy={handleFetchAnalogy}
          />
        )}
      </div>

      <QuizOverlay
        isOpen={quizOpen}
        isLoading={quizLoading}
        error={quizError}
        topicFallback={lastQuizReq?.topic || 'Quiz Mode'}
        difficultyLabel={quizDifficulty.label}
        requestedCount={quizCount}
        languageLabel={language}
        session={quizSession}
        quizIdx={quizIdx}
        answers={quizAnswers}
        finished={quizFinished}
        summary={quizSummary}
        onClose={() => {
          stopSpeech();
          setQuizOpen(false);
        }}
        onRetry={() => lastQuizReq && startQuizGeneration(lastQuizReq)}
        onSpeakQuestion={handleSpeakQuizQuestion}
        onSelectAnswer={(optIdx) => {
          if (quizAnswers[quizIdx] !== undefined) return;
          setQuizAnswers((prev) => ({ ...prev, [quizIdx]: optIdx }));
        }}
        onPrev={() => setQuizIdx((i) => Math.max(0, i - 1))}
        onNext={() => {
          const total = quizSession?.questions.length || 0;
          if (quizIdx < total - 1) setQuizIdx((i) => i + 1);
          else setQuizFinished(true);
        }}
        onRetakeMissed={handleRetakeMissed}
        onRestartQuiz={() => lastQuizReq && startQuizGeneration(lastQuizReq)}
      />

      <ComicStudioOverlay
        isOpen={studioOpen}
        language={language}
        selectedModel={selectedComicModel}
        onSelectModel={setSelectedComicModel}
        onClose={() => setStudioOpen(false)}
        onToast={showToast}
      />

      <SavedDecksModal
        isOpen={savedModalOpen}
        decks={savedDecks}
        onClose={() => setSavedModalOpen(false)}
        onOpenDeck={(deck) => {
          setSavedModalOpen(false);
          openDeckInReel(deck, true);
        }}
        onDeleteDeck={(id) => setSavedDecks((prev) => prev.filter((d) => d.id !== id))}
      />

      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed left-1/2 z-[90] max-w-[90vw] -translate-x-1/2 rounded-full border border-[var(--cyan)] bg-[var(--surface-elevated)] px-4 py-2.5 text-center text-[13px] text-[var(--ink)] shadow-lg ${
            studioOpen ? 'top-[70px]' : 'bottom-6'
          }`}
        >
          {toastMsg}
        </div>
      )}
    </>
  );
}
