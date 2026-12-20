import type {
  Deck,
  ExpressionKind,
  FlashCard,
  ImageEngineOption,
  LanguageMode,
  QuizDifficultyOption,
  QuizQuestion,
  QuizSummary,
} from '../types/aura';

export const STORAGE_KEY_DECKS = 'aura_deck_saved_v1';

export const IMAGE_ENGINE_OPTIONS: ImageEngineOption[] = [
  {
    id: 'NANO_BANANA_LITE',
    label: 'Nano Banana Lite',
    shortLabel: 'NB Lite',
    model: 'gemini-3.1-flash-lite-image',
  },
  {
    id: 'NANO_BANANA_3',
    label: 'Nano Banana 3',
    shortLabel: 'NB 3',
    model: 'gemini-nano-banana-3',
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

export const QUICK_SPARKS = [
  'Transformer Self-Attention',
  'CRISPR-Cas9 Gene Editing',
  'Quantum Superposition',
  'Supply & Demand Elasticity',
  'TCP vs UDP Networking',
];

export const STUDIO_RATIOS = ['9:16', '1:1', '3:4', '16:9'] as const;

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
      body: 'Each Query takes a dot product with every Key, scales down by sqrt(d_k) to keep gradients stable, and passes through softmax to blend the Value vectors.',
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
