export type InputMode = 'TEXT' | 'SYLLABUS';
export type LanguageMode = 'ENGLISH' | 'HINGLISH';
export type VoiceProfile = 'ADAM' | 'BUNTY';
export type CardType = 'TITLE' | 'OVERVIEW' | 'EXPLAIN' | 'ANALOGY' | 'TAKEAWAYS' | 'QUIZ';
export type ExpressionKind = 'IDIOM' | 'COUPLET' | 'PHRASE';

export interface CardBullet {
  title: string;
  detail: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
  conceptTag?: string;
}

export interface FlashCard {
  type: CardType;
  badgeLabel?: string;
  title?: string;
  body?: string;
  bullets?: CardBullet[];
  keyTerms?: string[];
  hardConcept?: string;
  analogyTitle?: string;
  expressionKind?: ExpressionKind;
  dailyExpression?: string;
  takeaways?: string[];
  questions?: QuizQuestion[];
}

export interface Deck {
  id: string;
  topicTitle: string;
  sourceSummary?: string;
  readTimeMinutes?: number;
  languageMode?: LanguageMode;
  savedAt?: number;
  cards: FlashCard[];
}

export interface SyllabusAttachment {
  name: string;
  mimeType: string;
  base64Data?: string;
  previewUrl?: string | null;
  textContent?: string;
}

export interface QuizDifficultyOption {
  id: 'QUICK' | 'STANDARD' | 'CHALLENGE';
  label: string;
  subtitle: string;
  directive: string;
}

export interface QuizSession {
  topicTitle: string;
  sourceSummary?: string;
  difficulty: string;
  questions: QuizQuestion[];
  isRetakeWrongOnly: boolean;
}

export interface QuizRequest {
  mode: 'TEXT' | 'SYLLABUS' | 'DECK';
  topic: string;
  syllabus: SyllabusAttachment | null;
  focus: string;
  deck: Deck | null;
}

export interface QuizSummary {
  total: number;
  answered: number;
  correct: number;
  accuracy: number;
  bestStreak: number;
  wrongIndices: number[];
}

export interface ImageEngineOption {
  id: 'NANO_BANANA_LITE' | 'NANO_BANANA_3';
  label: string;
  shortLabel: string;
  model: string;
}

export interface StudioPhoto {
  id: string;
  prompt: string;
  dataUrl: string;
  mimeType: string;
  base64: string;
  engineLabel: string;
}
