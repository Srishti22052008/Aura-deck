import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCardSpeechText,
  buildComicImagePrompt,
  buildQuizSpeechText,
  buildStudyFlashcardSpeech,
  COMIC_STYLE_OPTIONS,
  computeFlashcardProgress,
  computeQuizSummary,
  DEMO_DECK,
  deriveFlashcardsFromDeck,
  extractJsonString,
  getLanguageSubtitle,
  getVoiceProfileForLanguage,
  isSafeDataImageUrl,
  isValidCloudflareAccountId,
  normalizeComicPanels,
  normalizeDeckCards,
  normalizeQuizQuestions,
  normalizeStudyFlashcards,
  parseCloudflareImagePayload,
  shouldAutoSpeakOnCardChange,
  shuffleFlashcards,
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

test('buildComicImagePrompt appends selected style hint cleanly', () => {
  const prompt = buildComicImagePrompt('A robot explaining TCP handshake', COMIC_STYLE_OPTIONS[1]);
  assert.match(prompt, /^A robot explaining TCP handshake\./);
  assert.match(prompt, /Japanese manga illustration/);
  assert.equal(buildComicImagePrompt('   ', COMIC_STYLE_OPTIONS[0]), '');
});

test('normalizeComicPanels clamps panel count to 4 and fills missing captions safely', () => {
  const panels = normalizeComicPanels(
    [
      { title: 'Beat 1', caption: 'Hello!', visualPrompt: 'Robot waves' },
      { title: 'Beat 2', visualPrompt: 'Packet flies' },
      { title: 'Beat 3', visualPrompt: 'ACK arrives' },
      { title: 'Beat 4', visualPrompt: 'Handshake complete' },
      { title: 'Extra Beat 5', visualPrompt: 'Should be dropped' },
    ],
    'TCP'
  );
  assert.equal(panels.length, 4);
  assert.equal(panels[0].panelNumber, 1);
  assert.equal(panels[1].caption, 'Beat 2');
  assert.equal(panels[3].panelNumber, 4);
});

test('isValidCloudflareAccountId and isSafeDataImageUrl guard external boundaries', () => {
  assert.equal(isValidCloudflareAccountId('0123456789abcdef0123456789abcdef'), true);
  assert.equal(isValidCloudflareAccountId('../etc/passwd'), false);
  assert.equal(isValidCloudflareAccountId('short'), false);
  assert.equal(isSafeDataImageUrl('data:image/png;base64,iVBORw0KGgo='), true);
  assert.equal(isSafeDataImageUrl('javascript:alert(1)'), false);
});

test('parseCloudflareImagePayload handles both FLUX JSON base64 and SDXL raw bytes', () => {
  const fluxJson = new TextEncoder().encode(
    JSON.stringify({ success: true, result: { image: '/9j/4AAQ' } })
  );
  const fluxRes = parseCloudflareImagePayload('application/json', fluxJson);
  assert.equal(fluxRes.mimeType, 'image/jpeg');
  assert.equal(fluxRes.dataUrl, 'data:image/jpeg;base64,/9j/4AAQ');

  const sdxlBytes = new Uint8Array([137, 80, 78, 71]);
  const sdxlRes = parseCloudflareImagePayload('image/png', sdxlBytes);
  assert.equal(sdxlRes.mimeType, 'image/png');
  assert.match(sdxlRes.dataUrl, /^data:image\/png;base64,/);

  const errJson = new TextEncoder().encode(
    JSON.stringify({ success: false, errors: [{ message: 'Invalid token' }] })
  );
  assert.throws(() => parseCloudflareImagePayload('application/json', errJson), /Invalid token/);
});

test('normalizeStudyFlashcards filters empty cards, supports aliases, and preserves longer descriptions', () => {
  const longBack = 'Self-attention connects every token to every other token in parallel. '.repeat(11).trim();
  const overlyLongBack = 'A'.repeat(1400);
  assert.ok(longBack.length > 520 && longBack.length < 1200);
  const cards = normalizeStudyFlashcards([
    { term: 'Entropy', definition: 'Measure of disorder.', hint: 'Chaos' },
    { front: 'Valid Q', back: longBack, tag: 'Core' },
    { front: 'Cap check', back: overlyLongBack },
    { front: '', back: 'Missing front' },
    null,
  ]);
  assert.equal(cards.length, 3);
  assert.equal(cards[0].front, 'Entropy');
  assert.equal(cards[0].back, 'Measure of disorder.');
  assert.equal(cards[1].id, 'fc_2');
  assert.equal(cards[1].back, longBack);
  assert.equal(cards[2].back.length, 1200);
});

test('deriveFlashcardsFromDeck converts DEMO_DECK into study flip cards', () => {
  const cards = deriveFlashcardsFromDeck(DEMO_DECK);
  assert.ok(cards.length >= 5);
  assert.ok(cards.some((c) => /Query \(Q\)/.test(c.front)));
});

test('computeFlashcardProgress, shuffleFlashcards, and buildStudyFlashcardSpeech behave deterministically', () => {
  const sample = [
    { id: 'a', front: 'Q1', back: 'A1' },
    { id: 'b', front: 'Q2', back: 'A2' },
    { id: 'c', front: 'Q3', back: 'A3' },
    { id: 'd', front: 'Q4', back: 'A4' },
  ];
  const progress = computeFlashcardProgress(sample, { a: 'GOT_IT', b: 'GOT_IT', c: 'LEARNING' });
  assert.deepEqual(progress, { total: 4, mastered: 2, learning: 1, remaining: 1, percent: 50 });

  const shuffled = shuffleFlashcards(sample, () => 0);
  assert.equal(shuffled.length, 4);
  assert.notEqual(shuffled[0].id, 'a');
  assert.equal(buildStudyFlashcardSpeech(sample[0], 'FRONT'), 'Q1');
  assert.equal(buildStudyFlashcardSpeech(sample[0], 'BACK'), 'Answer: A1');
});
