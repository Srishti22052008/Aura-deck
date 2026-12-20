import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCardSpeechText,
  buildQuizSpeechText,
  computeQuizSummary,
  DEMO_DECK,
  extractJsonString,
  getLanguageSubtitle,
  getVoiceProfileForLanguage,
  normalizeDeckCards,
  normalizeQuizQuestions,
  shouldAutoSpeakOnCardChange,
} from './auraLogic';

test('extractJsonString strips markdown fences and surrounding prose', () => {
  const raw = 'Here is your JSON:\n```json\n{"topicTitle":"Quantum","cards":[]}\n```\nDone!';
  assert.equal(extractJsonString(raw), '{"topicTitle":"Quantum","cards":[]}');
});

test('normalizeQuizQuestions clamps out-of-range correctIndex and drops invalid items', () => {
  const normalized = normalizeQuizQuestions([
    { question: 'Valid Q', options: ['A', 'B', 'C'], correctIndex: 9, explanation: 'Exp', conceptTag: 'Core' },
    { question: 'Too few options', options: ['Only one'], correctIndex: 0 },
    null,
  ]);
  assert.equal(normalized.length, 1);
  assert.equal(normalized[0].correctIndex, 2);
  assert.equal(normalized[0].conceptTag, 'Core');
});

test('normalizeDeckCards safely coerces card types and arrays', () => {
  const cards = normalizeDeckCards([
    {
      type: 'overview',
      title: 'Summary',
      bullets: [{ title: 'P1', detail: 'D1' }, null],
      keyTerms: ['Alpha', ''],
    },
    { type: 'UNKNOWN_KIND', title: 'Fallback' },
  ]);
  assert.equal(cards.length, 2);
  assert.equal(cards[0].type, 'OVERVIEW');
  assert.equal(cards[0].bullets?.length, 1);
  assert.deepEqual(cards[0].keyTerms, ['Alpha']);
  assert.equal(cards[1].type, 'EXPLAIN');
});

test('computeQuizSummary tracks accuracy, best streak, and missed indices', () => {
  const questions = [
    { question: 'Q1', options: ['A', 'B'], correctIndex: 0 },
    { question: 'Q2', options: ['A', 'B'], correctIndex: 1 },
    { question: 'Q3', options: ['A', 'B'], correctIndex: 0 },
    { question: 'Q4', options: ['A', 'B'], correctIndex: 1 },
  ];
  const summary = computeQuizSummary(questions, { 0: 0, 1: 0, 2: 0, 3: 1 });
  assert.equal(summary.total, 4);
  assert.equal(summary.answered, 4);
  assert.equal(summary.correct, 3);
  assert.equal(summary.accuracy, 75);
  assert.equal(summary.bestStreak, 2);
  assert.deepEqual(summary.wrongIndices, [1]);
});

test('buildCardSpeechText and buildQuizSpeechText produce readable narration', () => {
  const overview = DEMO_DECK.cards.find((c) => c.type === 'OVERVIEW');
  const speech = buildCardSpeechText(overview);
  assert.match(speech, /Three Vectors Power Every Word/);
  assert.match(speech, /Query \(Q\)/);

  const quizText = buildQuizSpeechText({
    question: 'What is TCP?',
    options: ['Reliable protocol', 'Stateless video'],
    correctIndex: 0,
  });
  assert.match(quizText, /Option A: Reliable protocol/);
});

test('getVoiceProfileForLanguage and getLanguageSubtitle map Hinglish to Bunty voice', () => {
  assert.equal(getVoiceProfileForLanguage('HINGLISH'), 'BUNTY');
  assert.equal(getVoiceProfileForLanguage('ENGLISH'), 'ADAM');
  assert.match(getLanguageSubtitle('HINGLISH'), /^Bunty voice/);
  assert.match(getLanguageSubtitle('ENGLISH'), /^Adam voice/);
});

test('shouldAutoSpeakOnCardChange triggers automatic speech only on valid card transitions', () => {
  assert.equal(shouldAutoSpeakOnCardChange(0, 1, 6), true);
  assert.equal(shouldAutoSpeakOnCardChange(1, 1, 6), false);
  assert.equal(shouldAutoSpeakOnCardChange(0, -1, 6), false);
  assert.equal(shouldAutoSpeakOnCardChange(5, 6, 6), false);
});
