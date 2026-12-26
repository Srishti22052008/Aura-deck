import type {
  Deck,
  ExpressionKind,
  FlashCard,
  InputMode,
  LanguageMode,
  QuizDifficultyOption,
  QuizQuestion,
  SyllabusAttachment,
} from '../types/aura';

async function postJson<T>(url: string, body: unknown, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string })?.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export function generateReelDeck(params: {
  inputMode: InputMode;
  promptText: string;
  syllabus: SyllabusAttachment | null;
  focus: string;
  language: LanguageMode;
}): Promise<Deck> {
  return postJson<Deck>('/api/reel', params);
}

export function generateQuizSession(params: {
  mode: 'TEXT' | 'SYLLABUS' | 'DECK';
  topic: string;
  syllabus: SyllabusAttachment | null;
  focus: string;
  deck: Deck | null;
  difficulty: QuizDifficultyOption;
  count: number;
  language: LanguageMode;
}): Promise<{ topicTitle: string; sourceSummary: string; questions: QuizQuestion[] }> {
  return postJson('/api/quiz', params);
}

export function generateFlashcardsSession(params: {
  mode: 'TEXT' | 'SYLLABUS' | 'DECK';
  topic: string;
  syllabus: SyllabusAttachment | null;
  focus: string;
  deck: Deck | null;
  count: number;
  language: LanguageMode;
}): Promise<{
  topicTitle: string;
  sourceSummary: string;
  cards: Array<{ id: string; front: string; back: string; hint?: string; tag?: string }>;
}> {
  return postJson('/api/flashcards', params);
}

export function fetchCardAnalogy(params: {
  kind: ExpressionKind;
  concept: string;
  topicTitle: string;
  language: LanguageMode;
}): Promise<{
  expressionKind?: ExpressionKind;
  dailyExpression?: string;
  analogyTitle?: string;
  explanation?: string;
}> {
  return postJson('/api/analogy', params);
}

export function refreshFlashCard(params: {
  card: FlashCard;
  topicTitle: string;
  language: LanguageMode;
}): Promise<Partial<FlashCard>> {
  return postJson('/api/refresh-card', params);
}

export async function fetchHealth(): Promise<{
  ok: boolean;
  hasApiKey: boolean;
  hasCloudflareConfig: boolean;
}> {
  const res = await fetch('/api/health');
  const data = await res.json().catch(() => ({}));
  return {
    ok: Boolean(data?.ok),
    hasApiKey: Boolean(data?.hasApiKey),
    hasCloudflareConfig: Boolean(data?.hasCloudflareConfig),
  };
}

export function generateComicScript(params: {
  prompt: string;
  styleId: string;
  language: LanguageMode;
}): Promise<{
  topicTitle: string;
  panels: Array<{ panelNumber: number; title: string; caption: string; visualPrompt: string }>;
}> {
  return postJson('/api/comic-script', params);
}

export function generateComicPanel(params: {
  prompt: string;
  styleId: string;
  modelId: string;
}): Promise<{
  dataUrl: string;
  mimeType: string;
  base64: string;
  modelLabel: string;
}> {
  return postJson('/api/comic-panel', params);
}

export function synthesizeSpeechAudio(
  params: { text: string; language: LanguageMode },
  signal?: AbortSignal
): Promise<{ mimeType: string; base64: string; voiceName: string }> {
  return postJson('/api/tts', params, signal);
}
