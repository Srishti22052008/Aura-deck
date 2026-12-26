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

export type ComicMode = 'STRIP_4' | 'SINGLE';

export type ComicModelId = 'CF_FLUX_SCHNELL' | 'CF_SDXL';

export type ComicStyleId = 'CLASSIC' | 'MANGA' | 'CYBERPUNK' | 'CHIBI';

export interface ComicModelOption {
  id: ComicModelId;
  label: string;
  shortLabel: string;
  model: '@cf/black-forest-labs/flux-1-schnell' | '@cf/stabilityai/stable-diffusion-xl-base-1.0';
}

export interface ComicStyleOption {
  id: ComicStyleId;
  label: string;
  promptHint: string;
}

export interface ComicPanel {
  panelNumber: number;
  title: string;
  caption: string;
  visualPrompt: string;
  imageDataUrl?: string;
  isLoading?: boolean;
  error?: string;
  sampleArtId?: 'attn_1' | 'attn_2' | 'attn_3' | 'attn_4';
}

export interface ComicStrip {
  id: string;
  topicTitle: string;
  styleId: ComicStyleId;
  styleLabel: string;
  modelId: ComicModelId;
  modelLabel: string;
  mode: ComicMode;
  language: LanguageMode;
  panels: ComicPanel[];
  isSample?: boolean;
}

export interface StudyFlashcard {
  id: string;
  front: string;
  back: string;
  hint?: string;
  tag?: string;
}

export interface FlashcardSession {
  topicTitle: string;
  sourceSummary?: string;
  language: LanguageMode;
  cards: StudyFlashcard[];
  isSample?: boolean;
}

export interface FlashcardRequest {
  mode: 'TEXT' | 'SYLLABUS' | 'DECK';
  topic: string;
  syllabus: SyllabusAttachment | null;
  focus: string;
  deck: Deck | null;
  count: number;
}

export type FlashcardMark = 'GOT_IT' | 'LEARNING';
