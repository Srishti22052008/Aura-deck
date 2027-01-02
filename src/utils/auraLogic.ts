import type {
  ComicModelOption,
  ComicPanel,
  ComicStrip,
  ComicStyleOption,
  Deck,
  ExpressionKind,
  FlashCard,
  FlashcardMark,
  FlashcardSession,
  LanguageMode,
  QuizDifficultyOption,
  QuizQuestion,
  QuizSummary,
  StudyFlashcard,
} from '../types/aura';

export const STORAGE_KEY_DECKS = 'aura_deck_saved_v1';

export const COMIC_MODEL_OPTIONS: ComicModelOption[] = [
  {
    id: 'CF_FLUX_SCHNELL',
    label: 'FLUX.1 Schnell',
    shortLabel: 'FLUX.1',
    model: '@cf/black-forest-labs/flux-1-schnell',
  },
  {
    id: 'CF_SDXL',
    label: 'SDXL Base 1.0',
    shortLabel: 'SDXL',
    model: '@cf/stabilityai/stable-diffusion-xl-base-1.0',
  },
];

export const COMIC_STYLE_OPTIONS: ComicStyleOption[] = [
  {
    id: 'CLASSIC',
    label: 'Classic Comic',
    promptHint: 'vibrant classic comic book illustration, bold black ink outlines, halftone dots, dynamic framing, clean cel shading, no text or speech bubbles in the image',
  },
  {
    id: 'MANGA',
    label: 'Manga',
    promptHint: 'expressive Japanese manga illustration, crisp ink linework, dramatic speed lines, clean screentone shading, no text or speech bubbles in the image',
  },
  {
    id: 'CYBERPUNK',
    label: 'Cyberpunk',
    promptHint: 'stylized sci-fi graphic novel panel, deep indigo and electric cyan lighting, dramatic comic shadows, bold ink lines, no text or speech bubbles in the image',
  },
  {
    id: 'CHIBI',
    label: 'Chibi Study',
    promptHint: 'charming educational chibi comic art, friendly expressive characters, bright clear colors, thick playful outlines, no text or speech bubbles in the image',
  },
];

export const QUIZ_DIFFICULTIES: QuizDifficultyOption[] = [
  {
    id: 'QUICK',
    label: 'Quick',
    subtitle: 'Core recall & definitions',
    directive: 'Focus on clear foundational recall, key definitions, and high-yield core facts.',
  },
  {
    id: 'STANDARD',
    label: 'Standard',
    subtitle: 'Concepts & applied reasoning',
    directive: 'Balance conceptual understanding, cause-and-effect reasoning, and practical exam-style application.',
  },
  {
    id: 'CHALLENGE',
    label: 'Challenge',
    subtitle: 'Deep edge cases & traps',
    directive: 'Craft rigorous multi-step analytical questions with plausible distractors, edge cases, and common misconceptions.',
  },
];

export const QUIZ_COUNTS = [5, 10, 15] as const;

export const FLASHCARD_COUNTS = [6, 8, 12] as const;

export const QUICK_SPARKS = [
  'Transformer Self-Attention',
  'CRISPR-Cas9 Gene Editing',
  'Quantum Superposition',
  'Supply & Demand Elasticity',
  'TCP vs UDP Networking',
];

export const DEMO_COMIC_STRIP: ComicStrip = {
  id: 'sample_attention_comic',
  topicTitle: 'How Self-Attention Works',
  styleId: 'CLASSIC',
  styleLabel: 'Classic Comic',
  modelId: 'CF_FLUX_SCHNELL',
  modelLabel: 'FLUX.1 Schnell',
  mode: 'STRIP_4',
  language: 'ENGLISH',
  isSample: true,
  panels: [
    {
      panelNumber: 1,
      title: 'The Crowded Sentence',
      caption: 'Old models read word by word... by the end, I forgot the start!',
      visualPrompt: 'A student overwhelmed by floating glowing word blocks lined up in a long queue',
      sampleArtId: 'attn_1',
    },
    {
      panelNumber: 2,
      title: 'Enter Q, K & V',
      caption: 'Query asks, Key waves its badge, and Value carries the real meaning!',
      visualPrompt: 'Three comic heroes labeled Q, K, and V standing dynamically in a futuristic classroom',
      sampleArtId: 'attn_2',
    },
    {
      panelNumber: 3,
      title: 'Spotlight on Meaning',
      caption: 'Dot-product scores light up the words that actually belong together.',
      visualPrompt: 'Bright cyan spotlight beams connecting matching floating tokens across a dark stage',
      sampleArtId: 'attn_3',
    },
    {
      panelNumber: 4,
      title: 'Instant Context!',
      caption: 'All tokens linked in parallel — now the whole sentence clicks at once!',
      visualPrompt: 'A smiling superhero robot holding a glowing neural web connecting every word harmoniously',
      sampleArtId: 'attn_4',
    },
  ],
};

export const DEMO_FLASHCARD_SESSION: FlashcardSession = {
  topicTitle: 'Transformer Self-Attention',
  sourceSummary: 'Core intuition behind Query, Key, Value, and scaled dot-product attention.',
  language: 'ENGLISH',
  isSample: true,
  cards: [
    {
      id: 'fc_sample_1',
      front: 'What problem does Self-Attention solve compared to RNNs?',
      back: 'RNNs read sentences strictly one word at a time, which slows down training and makes early words fade before the end of a long passage. Self-Attention lets every token look at every other token directly in a single parallel step. For example, in a 40-word sentence, the final pronoun can connect straight back to its subject in the first clause without squeezing meaning through a single hidden state.',
      hint: 'Think about reading speed and distance between words.',
      tag: 'Core Idea',
    },
    {
      id: 'fc_sample_2',
      front: 'What is the role of the Query (Q) vector in self-attention?',
      back: 'The Query vector encodes what kind of information the current token is actively searching for from the rest of the sentence. It is created by multiplying the token’s embedding by a learned weight matrix W_Q, and it is then compared against every other token’s Key vector via dot product. For instance, the word "it" generates a Query that searches for singular nouns earlier in the sentence so it can resolve what "it" refers to.',
      hint: 'It asks the matching question for the current token.',
      tag: 'QKV Vectors',
    },
    {
      id: 'fc_sample_3',
      front: 'How do Key (K) and Value (V) vectors differ in attention?',
      back: 'The Key vector acts like a searchable label or index describing what each token can offer when another token queries it. The Value vector carries the actual contextual information that gets blended and passed forward once a match score is computed. Think of a YouTube search: your Query matches video titles (Keys), and then you actually watch the content inside the winning videos (Values).',
      hint: 'Compare the searchable label with the actual payload.',
      tag: 'QKV Vectors',
    },
    {
      id: 'fc_sample_4',
      front: 'Why do we divide QK^T by sqrt(d_k) before applying softmax?',
      back: 'When the vector dimension d_k is large, dot products between random Query and Key vectors grow large in variance and magnitude. Feeding huge positive or negative scores into softmax pushes the curve into nearly flat extreme regions where probabilities snap to 0 or 1 and gradients almost vanish, stalling learning. Dividing by sqrt(d_k) rescales the scores back toward unit variance so training stays smooth and stable.',
      hint: 'Keep softmax out of saturated flat regions during backprop.',
      tag: 'Math',
    },
    {
      id: 'fc_sample_5',
      front: 'What does softmax output in the scaled dot-product attention formula?',
      back: 'Softmax turns the raw similarity scores for a given token into positive attention weights that sum to exactly 1. These weights decide how strongly each token’s Value vector contributes to the final weighted-sum representation. For example, if "bank" scores 0.88 against "river" and 0.04 against "the", the updated representation for "bank" pulls most of its meaning from water rather than finance.',
      hint: 'Normalized weights between 0 and 1 that sum to 1.',
      tag: 'Formula',
    },
    {
      id: 'fc_sample_6',
      front: 'Why do Transformers use Multi-Head Attention instead of a single head?',
      back: 'A single attention head averages all relationships together, which forces it to prioritize only one type of pattern at a time. Multi-Head Attention runs several smaller attention heads in parallel, each with its own learned Q, K, and V projections, so different heads can specialize simultaneously. One head might track subject-verb agreement, another resolves pronouns, and a third captures emotional tone or long-range semantic clues before concatenating the results.',
      hint: 'Multiple specialized spotlights running in parallel.',
      tag: 'Architecture',
    },
  ],
};

export interface CuratedWisdomEntry {
  expression: string;
  analogyTitle: string;
  explanation: string;
}

export const CURATED_WISDOM: Record<LanguageMode, Record<ExpressionKind, CuratedWisdomEntry[]>> = {
  ENGLISH: {
    IDIOM: [
      {
        expression: 'A stitch in time saves nine.',
        analogyTitle: 'Think of it like fixing a small tear early',
        explanation: 'Handling tiny inefficiencies right away prevents massive downstream complexity later.',
      },
      {
        expression: 'Do not put all your eggs in one basket.',
        analogyTitle: 'Think of it like spreading risk across buckets',
        explanation: 'Distributing work or state prevents a single bottleneck from breaking the whole system.',
      },
      {
        expression: 'Measure twice, cut once.',
        analogyTitle: 'Think of it like checking alignment before acting',
        explanation: 'Validating inputs early saves expensive rework at the final stage.',
      },
    ],
    COUPLET: [
      {
        expression: 'Small steps repeated every day,\nCarve solid rock and clear the way.',
        analogyTitle: 'Think of it like tiny updates adding up',
        explanation: 'Repeated small refinements converge smoothly toward the right solution.',
      },
      {
        expression: 'Where order guides the noisy stream,\nScattered pieces form one clean beam.',
        analogyTitle: 'Think of it like tuning chaos into signal',
        explanation: 'Structured filtering turns raw noise into clear, actionable meaning.',
      },
    ],
    PHRASE: [
      {
        expression: 'Seeing the forest for the trees.',
        analogyTitle: 'Think of it like zooming out on the map',
        explanation: 'Focusing on the overall pattern helps every individual detail click into place.',
      },
      {
        expression: 'Finding the signal in the noise.',
        analogyTitle: 'Think of it like isolating one clear voice',
        explanation: 'Attention mechanisms weight what actually matters and quiet irrelevant clutter.',
      },
    ],
  },
  HINGLISH: {
    IDIOM: [
      {
        expression: 'Boond boond se sagar bharta hai.',
        analogyTitle: 'Think of it like chhote drops filling an ocean',
        explanation: 'Har chhota step aur iteration milkar bada final result banata hai.',
      },
      {
        expression: 'Jaisa beej, waisa phal.',
        analogyTitle: 'Think of it like clean input giving clean output',
        explanation: 'Jitna structured input doge, system utna hi accurate result nikalega.',
      },
    ],
    COUPLET: [
      {
        expression: 'Karat karat abhyas ke, jadmati hot sujan,\nRasri aavat jaat te, sil par padat nisan.',
        analogyTitle: 'Think of it like practice carving a stone',
        explanation: 'Bar-bar practice aur tuning se sabse tough pattern bhi master ho jata hai.',
      },
      {
        expression: 'Chhota kadam har roz badhaye,\nManzil khud paas chali aaye.',
        analogyTitle: 'Think of it like steady step-by-step progress',
        explanation: 'Ek sath jump maarne ke bajaye controlled steps se accuracy milti hai.',
      },
    ],
    PHRASE: [
      {
        expression: 'Seedhi baat, no bakwas.',
        analogyTitle: 'Think of it like cutting straight to the core',
        explanation: 'Extra noise hata ke sirf high-impact signal par focus karna best approach hai.',
      },
      {
        expression: 'Sahi waqt par sahi chabi.',
        analogyTitle: 'Think of it like matching the exact lock',
        explanation: 'Right index ya rule lagte hi poora mechanism turant unlock ho jata hai.',
      },
    ],
  },
};

export const DEMO_DECK: Deck = {
  id: 'demo_transformer_attention',
  topicTitle: 'Transformer Self-Attention',
  sourceSummary: 'How neural networks weigh relationships between tokens in parallel.',
  readTimeMinutes: 3,
  languageMode: 'ENGLISH',
  cards: [
    {
      type: 'TITLE',
      badgeLabel: 'TITLE REEL',
      title: 'Transformer Self-Attention',
      body: 'How modern AI models read an entire sentence at once and decide which words matter most to each other.',
    },
    {
      type: 'OVERVIEW',
      badgeLabel: 'BIG PICTURE',
      title: 'Three Vectors Power Every Word',
      bullets: [
        {
          title: 'Query (Q)',
          detail: 'What this token is looking for from the rest of the sequence.',
        },
        {
          title: 'Key (K)',
          detail: 'What label or identity each token advertises to others.',
        },
        {
          title: 'Value (V)',
          detail: 'The actual meaning passed forward once two tokens match.',
        },
      ],
    },
    {
      type: 'EXPLAIN',
      badgeLabel: 'CORE CONCEPT',
      title: 'Scaled Dot-Product Attention',
      body: 'Each token projects into a Query vector and takes a dot product with every other token’s Key vector to measure relevance across the entire sentence. Those raw scores are divided by sqrt(d_k) so large dimensions do not push softmax into flat regions with vanishing gradients. Finally, softmax turns the scores into weights summing to 1 and blends the Value vectors into a context-aware representation.',
      keyTerms: ['Softmax Weights', 'Dot Product', 'Context Window', 'Multi-Head'],
    },
    {
      type: 'ANALOGY',
      badgeLabel: 'TRICKY CONCEPT DECODED',
      hardConcept: 'Attention Weighting',
      analogyTitle: 'Think of it like isolating one clear voice',
      expressionKind: 'PHRASE',
      dailyExpression: 'Finding the signal in the noise.',
      body: 'At a crowded café, you tune out background chatter and lock onto your friend’s voice—softmax weights work the exact same way across tokens.',
    },
    {
      type: 'TAKEAWAYS',
      badgeLabel: 'GOLDEN TAKEAWAYS',
      title: 'Lock It In',
      takeaways: [
        'Self-attention processes all tokens simultaneously instead of step-by-step.',
        'Scaling by sqrt(d_k) prevents softmax from saturating on large dimensions.',
        'Multi-head attention lets the model track syntax, meaning, and pronouns at once.',
      ],
    },
    {
      type: 'QUIZ',
      badgeLabel: 'QUICK QUIZ',
      title: 'Check Your Understanding',
      questions: [
        {
          question: 'Why do we divide QK^T by sqrt(d_k) before applying softmax?',
          options: [
            'To keep dot products from growing too large and flattening gradients',
            'To remove positional encodings from the token embeddings',
            'To convert token IDs directly into output vocabulary words',
          ],
          correctIndex: 0,
          explanation: 'Large dot products push softmax into tiny-gradient regions; dividing by sqrt(d_k) keeps variance near 1.',
        },
      ],
    },
  ],
};

export function extractJsonString(raw: string): string {
  const trimmed = raw
    .trim()
    .replace(/^```json/i, '')
    .replace(/^```/, '')
    .replace(/```$/, '')
    .trim();
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

export function normalizeQuizQuestions(rawQuestions: unknown): QuizQuestion[] {
  if (!Array.isArray(rawQuestions)) return [];
  return rawQuestions
    .filter((q): q is Record<string, unknown> => Boolean(q && typeof q === 'object'))
    .map((q) => {
      const question = String(q.question ?? '').trim();
      const rawOptions = Array.isArray(q.options) ? q.options : [];
      const options = rawOptions
        .slice(0, 4)
        .map((o) => String(o ?? '').trim())
        .filter(Boolean);
      const rawIndex = Number(q.correctIndex ?? 0);
      const safeIndex = Number.isFinite(rawIndex)
        ? Math.max(0, Math.min(Math.trunc(rawIndex), Math.max(options.length - 1, 0)))
        : 0;
      return {
        question,
        options,
        correctIndex: safeIndex,
        explanation: String(q.explanation ?? '').trim(),
        conceptTag: String(q.conceptTag ?? '').trim(),
      };
    })
    .filter((q) => q.question.length > 0 && q.options.length >= 2);
}

const VALID_CARD_TYPES = new Set(['TITLE', 'OVERVIEW', 'EXPLAIN', 'ANALOGY', 'TAKEAWAYS', 'QUIZ']);
const VALID_EXPRESSION_KINDS = new Set(['IDIOM', 'COUPLET', 'PHRASE']);

export function normalizeDeckCards(rawCards: unknown): FlashCard[] {
  if (!Array.isArray(rawCards)) return [];
  return rawCards
    .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
    .map((c) => {
      const rawType = String(c.type ?? 'EXPLAIN').toUpperCase();
      const type = (VALID_CARD_TYPES.has(rawType) ? rawType : 'EXPLAIN') as FlashCard['type'];
      const rawKind = String(c.expressionKind ?? 'IDIOM').toUpperCase();
      const expressionKind = (
        VALID_EXPRESSION_KINDS.has(rawKind) ? rawKind : 'IDIOM'
      ) as FlashCard['expressionKind'];

      const bullets = Array.isArray(c.bullets)
        ? c.bullets
            .filter((b): b is Record<string, unknown> => Boolean(b && typeof b === 'object'))
            .map((b) => ({
              title: String(b.title ?? '').trim(),
              detail: String(b.detail ?? '').trim(),
            }))
            .filter((b) => b.title || b.detail)
        : undefined;

      const keyTerms = Array.isArray(c.keyTerms)
        ? c.keyTerms.map((k) => String(k ?? '').trim()).filter(Boolean)
        : undefined;

      const takeaways = Array.isArray(c.takeaways)
        ? c.takeaways.map((t) => String(t ?? '').trim()).filter(Boolean)
        : undefined;

      const questions = c.questions ? normalizeQuizQuestions(c.questions) : undefined;

      return {
        type,
        badgeLabel: c.badgeLabel ? String(c.badgeLabel).trim() : undefined,
        title: c.title ? String(c.title).trim() : undefined,
        body: c.body ? String(c.body).trim() : undefined,
        bullets,
        keyTerms,
        hardConcept: c.hardConcept ? String(c.hardConcept).trim() : undefined,
        analogyTitle: c.analogyTitle ? String(c.analogyTitle).trim() : undefined,
        expressionKind,
        dailyExpression: c.dailyExpression ? String(c.dailyExpression).trim() : undefined,
        takeaways,
        questions,
      };
    });
}

export function computeQuizSummary(
  questions: QuizQuestion[],
  answers: Record<number, number>
): QuizSummary {
  let correct = 0;
  let curStreak = 0;
  let bestStreak = 0;
  const wrongIndices: number[] = [];

  questions.forEach((q, i) => {
    const picked = answers[i];
    if (picked !== undefined) {
      if (picked === q.correctIndex) {
        correct += 1;
        curStreak += 1;
        if (curStreak > bestStreak) bestStreak = curStreak;
      } else {
        curStreak = 0;
        wrongIndices.push(i);
      }
    } else {
      curStreak = 0;
    }
  });

  const total = questions.length;
  return {
    total,
    answered: Object.keys(answers).length,
    correct,
    accuracy: total > 0 ? Math.round((correct * 100) / total) : 0,
    bestStreak,
    wrongIndices,
  };
}

export function buildCardSpeechText(card: FlashCard | undefined): string {
  if (!card) return '';
  if (card.type === 'OVERVIEW') {
    const bulletsText = (card.bullets || [])
      .map((b) => `${b.title}: ${b.detail}`)
      .join('. ');
    return `${card.title || ''}. ${bulletsText}`.trim();
  }
  if (card.type === 'ANALOGY') {
    return [card.hardConcept, card.analogyTitle, card.dailyExpression, card.body]
      .filter(Boolean)
      .join('. ');
  }
  if (card.type === 'TAKEAWAYS') {
    return `${card.title || ''}. ${(card.takeaways || []).join('. ')}`.trim();
  }
  if (card.type === 'QUIZ') {
    const q = (card.questions || [])[0];
    return q ? q.question : card.title || '';
  }
  return `${card.title || ''}. ${card.body || ''}`.trim();
}

export function buildQuizSpeechText(q: QuizQuestion | undefined): string {
  if (!q) return '';
  const letters = ['A', 'B', 'C', 'D'];
  const opts = q.options
    .map((o, i) => `Option ${letters[i] || i + 1}: ${o}`)
    .join('. ');
  return `${q.question}. ${opts}`;
}

export function getVoiceProfileForLanguage(language: LanguageMode): 'ADAM' | 'BUNTY' {
  return language === 'HINGLISH' ? 'BUNTY' : 'ADAM';
}

export function getLanguageSubtitle(language: LanguageMode): string {
  return language === 'HINGLISH'
    ? 'Bunty voice · Hinglish cards, audio & quiz'
    : 'Adam voice · English cards, audio & quiz';
}

export function shouldAutoSpeakOnCardChange(
  prevIdx: number,
  nextIdx: number,
  totalCards: number
): boolean {
  return nextIdx !== prevIdx && nextIdx >= 0 && nextIdx < totalCards;
}

export function loadSavedDecksFromStorage(): Deck[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DECKS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function buildComicImagePrompt(scenePrompt: string, style: ComicStyleOption): string {
  const cleanScene = String(scenePrompt || '').trim().slice(0, 420);
  if (!cleanScene) return '';
  return `${cleanScene}. Style: ${style.promptHint}`;
}

export function normalizeComicPanels(rawPanels: unknown, fallbackTopic: string): ComicPanel[] {
  if (!Array.isArray(rawPanels)) return [];
  return rawPanels
    .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === 'object'))
    .slice(0, 4)
    .map((p, idx) => {
      const title = String(p.title ?? `Panel ${idx + 1}`).trim().slice(0, 60) || `Panel ${idx + 1}`;
      const caption = String(p.caption ?? '').trim().slice(0, 180);
      const visualPrompt =
        String(p.visualPrompt ?? p.prompt ?? `${fallbackTopic} scene ${idx + 1}`).trim().slice(0, 420);
      return {
        panelNumber: idx + 1,
        title,
        caption: caption || title,
        visualPrompt,
      };
    })
    .filter((p) => p.visualPrompt.length > 0);
}

export function isValidCloudflareAccountId(accountId: string): boolean {
  const cleaned = String(accountId || '').trim();
  return /^[a-fA-F0-9]{16,64}$/.test(cleaned) || /^[a-zA-Z0-9_-]{16,64}$/.test(cleaned);
}

export function isSafeDataImageUrl(url: string | undefined): boolean {
  if (!url) return false;
  return /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(url.trim());
}

export function parseCloudflareImagePayload(
  contentType: string,
  rawBytes: Uint8Array
): { dataUrl: string; mimeType: string; base64: string } {
  const lowerType = String(contentType || '').toLowerCase();
  if (lowerType.includes('application/json')) {
    const text = new TextDecoder().decode(rawBytes);
    const json = JSON.parse(text) as {
      success?: boolean;
      errors?: Array<{ message?: string }>;
      result?: { image?: string };
      image?: string;
    };
    if (json.success === false) {
      const errMsg = json.errors?.[0]?.message || 'Cloudflare Workers AI returned an error.';
      throw new Error(errMsg);
    }
    const b64 = String(json.result?.image || json.image || '').trim();
    if (!b64) {
      throw new Error('Cloudflare Workers AI did not return image data.');
    }
    const mimeType = b64.startsWith('iVBOR') ? 'image/png' : 'image/jpeg';
    return {
      dataUrl: `data:${mimeType};base64,${b64}`,
      mimeType,
      base64: b64,
    };
  }

  if (!rawBytes.byteLength) {
    throw new Error('Cloudflare Workers AI returned an empty image.');
  }
  const mimeType = lowerType.includes('jpeg') || lowerType.includes('jpg') ? 'image/jpeg' : 'image/png';
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < rawBytes.length; i += chunkSize) {
    binary += String.fromCharCode(...rawBytes.subarray(i, i + chunkSize));
  }
  const base64 = btoa(binary);
  return {
    dataUrl: `data:${mimeType};base64,${base64}`,
    mimeType,
    base64,
  };
}

export function normalizeStudyFlashcards(rawCards: unknown): StudyFlashcard[] {
  if (!Array.isArray(rawCards)) return [];
  return rawCards
    .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
    .slice(0, 20)
    .map((c, idx) => {
      const front = String(c.front ?? c.question ?? c.term ?? '').trim().slice(0, 300);
      const back = String(c.back ?? c.answer ?? c.definition ?? '').trim().slice(0, 1200);
      const hint = c.hint ? String(c.hint).trim().slice(0, 200) : undefined;
      const tag = c.tag ? String(c.tag).trim().slice(0, 32) : undefined;
      return {
        id: String(c.id || `fc_${idx + 1}`).trim().slice(0, 48),
        front,
        back,
        hint: hint || undefined,
        tag: tag || undefined,
      };
    })
    .filter((c) => c.front.length > 0 && c.back.length > 0);
}

export function deriveFlashcardsFromDeck(deck: Deck): StudyFlashcard[] {
  const result: StudyFlashcard[] = [];
  (deck.cards || []).forEach((card, idx) => {
    if (card.type === 'OVERVIEW' && card.bullets?.length) {
      card.bullets.forEach((b, bi) => {
        if (b.title && b.detail) {
          result.push({
            id: `fc_deck_${idx}_${bi}`,
            front: `What is ${b.title}?`,
            back: b.detail,
            tag: deck.topicTitle.slice(0, 24),
          });
        }
      });
      return;
    }
    if (card.type === 'TAKEAWAYS' && card.takeaways?.length) {
      result.push({
        id: `fc_deck_${idx}`,
        front: `Key takeaways for ${deck.topicTitle}`,
        back: card.takeaways.join(' · '),
        tag: 'Takeaways',
      });
      return;
    }
    if (card.type === 'QUIZ' && card.questions?.[0]) {
      const q = card.questions[0];
      const answer = q.options[q.correctIndex] || '';
      result.push({
        id: `fc_deck_${idx}`,
        front: q.question,
        back: `${answer}${q.explanation ? ` — ${q.explanation}` : ''}`,
        tag: 'Quick Check',
      });
      return;
    }
    if (card.type === 'ANALOGY' && card.dailyExpression) {
      result.push({
        id: `fc_deck_${idx}`,
        front: `Explain "${card.hardConcept || card.title || deck.topicTitle}" using a simple analogy.`,
        back: `${card.dailyExpression} ${card.body || ''}`.trim(),
        hint: card.analogyTitle,
        tag: 'Analogy',
      });
      return;
    }
    if (card.title && card.body) {
      result.push({
        id: `fc_deck_${idx}`,
        front: card.type === 'TITLE' ? `Summarize: ${card.title}` : card.title,
        back: card.body,
        hint: card.keyTerms?.slice(0, 2).join(', '),
        tag: card.badgeLabel?.slice(0, 24) || 'Concept',
      });
    }
  });
  return result.slice(0, 15);
}

export function computeFlashcardProgress(
  cards: StudyFlashcard[],
  marks: Record<string, FlashcardMark>
): { total: number; mastered: number; learning: number; remaining: number; percent: number } {
  let mastered = 0;
  let learning = 0;
  cards.forEach((c) => {
    if (marks[c.id] === 'GOT_IT') mastered += 1;
    else if (marks[c.id] === 'LEARNING') learning += 1;
  });
  const total = cards.length;
  return {
    total,
    mastered,
    learning,
    remaining: Math.max(0, total - mastered - learning),
    percent: total > 0 ? Math.round((mastered * 100) / total) : 0,
  };
}

export function shuffleFlashcards<T>(items: T[], rand: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildStudyFlashcardSpeech(
  card: StudyFlashcard | undefined,
  side: 'FRONT' | 'BACK'
): string {
  if (!card) return '';
  if (side === 'BACK') return `Answer: ${card.back}`;
  return card.front;
}

