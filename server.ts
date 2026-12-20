import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { extractJsonString, normalizeDeckCards, normalizeQuizQuestions } from './src/utils/auraLogic.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

let cachedAudioAi: GoogleGenAI | null = null;
function getAudioGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in Settings > Secrets.');
  }
  if (!cachedAudioAi) {
    cachedAudioAi = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedAudioAi;
}

type MultimodalBlock =
  | { type: 'image'; mime_type: string; data: string }
  | { type: 'document'; mime_type: string; data: string }
  | { type: 'text'; text: string };

function buildMultimodalInput(
  textPrompt: string,
  attachment?: { mimeType?: string; base64Data?: string } | null
): string | MultimodalBlock[] {
  if (attachment?.base64Data && attachment.mimeType) {
    if (attachment.mimeType === 'application/pdf') {
      return [
        {
          type: 'document',
          mime_type: attachment.mimeType,
          data: attachment.base64Data,
        },
        {
          type: 'text',
          text: textPrompt,
        },
      ];
    }
    return [
      {
        type: 'image',
        mime_type: attachment.mimeType,
        data: attachment.base64Data,
      },
      {
        type: 'text',
        text: textPrompt,
      },
    ];
  }
  return textPrompt;
}

async function runJsonInteraction(
  input: string | MultimodalBlock[],
  systemInstruction?: string
) {
  const ai = getGeminiClient();
  let lastError: unknown = null;

  const attempts: Array<{ model: string; thinkingLow?: boolean; timeoutMs: number; delayMs: number }> = [
    { model: 'gemini-3.5-flash-lite', timeoutMs: 20000, delayMs: 0 },
    { model: 'gemini-3.5-flash-lite', timeoutMs: 20000, delayMs: 500 },
    { model: 'gemini-3.5-flash-lite', timeoutMs: 20000, delayMs: 1200 },
    { model: 'gemini-4-hydrogen', thinkingLow: true, timeoutMs: 25000, delayMs: 0 },
  ];

  for (const attempt of attempts) {
    if (attempt.delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, attempt.delayMs));
    }
    try {
      const interaction = await ai.interactions.create(
        {
          model: attempt.model,
          input,
          ...(systemInstruction ? { system_instruction: systemInstruction } : {}),
          ...(attempt.thinkingLow ? { generation_config: { thinking_level: 'low' } } : {}),
          response_format: {
            type: 'text',
            mime_type: 'application/json',
          },
          store: false,
        },
        { timeout: attempt.timeoutMs, maxRetries: 0 }
      );

      const raw = interaction.output_text || '';
      if (!raw.trim()) {
        throw new Error('Gemini returned an empty response.');
      }
      const cleaned = extractJsonString(raw);
      return JSON.parse(cleaned);
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      if (/401|403|API_KEY_INVALID|PERMISSION_DENIED/i.test(msg)) {
        throw err;
      }
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Gemini request failed.');
}

function resolveAllowedCorsOrigin(origin: string | undefined): string | null {
  if (!origin) return null;
  const configured = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  if (configured.includes(origin)) {
    return origin;
  }

  let parsed: URL;
  try {
    parsed = new URL(origin);
  } catch {
    return null;
  }

  const { protocol, hostname } = parsed;
  if (
    protocol === 'https:' &&
    (hostname === 'sites.google.com' || hostname.endsWith('.googleusercontent.com'))
  ) {
    return origin;
  }
  if (
    (protocol === 'http:' || protocol === 'https:') &&
    (hostname === 'localhost' || hostname === '127.0.0.1')
  ) {
    return origin;
  }
  return null;
}

async function startServer() {
  const app = express();

  app.use('/api', (req, res, next) => {
    const allowedOrigin = resolveAllowedCorsOrigin(req.headers.origin);
    if (allowedOrigin) {
      res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      res.setHeader('Access-Control-Max-Age', '86400');
    }
    if (req.method === 'OPTIONS') {
      res.status(allowedOrigin ? 204 : 403).end();
      return;
    }
    next();
  });

  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, hasApiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post('/api/reel', async (req, res) => {
    try {
      const { inputMode, promptText, syllabus, focus, language } = req.body ?? {};
      const langDirective =
        language === 'HINGLISH'
          ? 'Write all cards in crisp natural Hinglish (Romanized Hindi mixed with English tech terms, NO Devanagari). For ANALOGY cards, use a real widely-used Hindi/Hinglish idiom, 2-line couplet/doha, or phrase.'
          : 'Write all cards in crisp energetic English. For ANALOGY cards, use a real widely-used everyday English idiom, 2-line couplet, or phrase.';

      const systemPrompt = `You are Aura Deck. Return strict JSON:
{
  "topicTitle": "string",
  "sourceSummary": "string",
  "readTimeMinutes": 3,
  "cards": [
    {
      "type": "TITLE|OVERVIEW|EXPLAIN|ANALOGY|TAKEAWAYS|QUIZ",
      "badgeLabel": "string",
      "title": "string",
      "body": "string",
      "bullets": [{"title": "string", "detail": "string"}],
      "keyTerms": ["string"],
      "hardConcept": "string",
      "analogyTitle": "Think of it like...",
      "expressionKind": "IDIOM|COUPLET|PHRASE",
      "dailyExpression": "string",
      "takeaways": ["string"],
      "questions": [{"question": "string", "options": ["A","B","C"], "correctIndex": 0, "explanation": "string"}]
    }
  ]
}
Include 5 to 8 rich cards covering TITLE, OVERVIEW, EXPLAIN, ANALOGY, TAKEAWAYS, QUIZ. ${langDirective}`;

      let input: ReturnType<typeof buildMultimodalInput>;
      if (inputMode === 'SYLLABUS' && syllabus) {
        if (syllabus.textContent) {
          input = `Syllabus content:\n${String(syllabus.textContent).slice(0, 120000)}\n\nFocus note: ${focus || ''}`;
        } else {
          input = buildMultimodalInput(
            `Extract the key concepts from this syllabus attachment into flashcards. Focus note: ${focus || ''}`,
            syllabus
          );
        }
      } else {
        const text = String(promptText || '').trim();
        if (!text) {
          res.status(400).json({ error: 'Enter a topic or paste study notes first.' });
          return;
        }
        input = `Create a high-retention interactive flashcard Reel for:\n${text}`;
      }

      const deck = await runJsonInteraction(input, systemPrompt);
      const cards = normalizeDeckCards(deck?.cards);
      if (!cards.length) {
        res.status(502).json({ error: 'AI did not return valid flashcard cards. Please try again.' });
        return;
      }
      res.json({
        ...deck,
        id: `deck_${Date.now()}`,
        topicTitle: String(deck?.topicTitle || promptText || 'Aura Deck').trim(),
        languageMode: language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH',
        cards,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate Reel.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/quiz', async (req, res) => {
    try {
      const { mode, topic, syllabus, focus, deck, difficulty, count, language } = req.body ?? {};
      const safeCount = Number(count) || 5;
      const langDirective =
        language === 'HINGLISH'
          ? 'Language: HINGLISH. Write questions, options, explanations, and topicTitle in natural conversational Hinglish (Romanized Hindi mixed cleanly with English technical terms, NO Devanagari script).'
          : 'Language: ENGLISH. Write all questions, options, explanations, and topicTitle in crisp, accurate English.';

      let sourceBlock = `Topic / Study Notes:\n${topic || 'Study Quiz'}`;
      let attachment: { mimeType?: string; base64Data?: string } | null = null;

      if (mode === 'SYLLABUS' && syllabus) {
        if (syllabus.textContent) {
          sourceBlock = `Syllabus Content (${syllabus.name}):\n${String(syllabus.textContent).slice(0, 120000)}\nFocus: ${focus || ''}`;
        } else if (syllabus.base64Data) {
          attachment = syllabus;
          sourceBlock = `Attached syllabus file (${syllabus.name}). Focus: ${focus || 'All key exam concepts'}`;
        }
      } else if (mode === 'DECK' && deck) {
        const digest = (deck.cards || [])
          .map((c: { type?: string; title?: string; body?: string }, i: number) => `${i + 1}. [${c.type}] ${c.title || ''} — ${c.body || ''}`)
          .join('\n');
        sourceBlock = `Flashcard Deck "${deck.topicTitle}":\n${digest}`;
      }

      const prompt = `You are Aura Deck's Quiz Master. Generate an interactive multiple-choice quiz with EXACTLY ${safeCount} distinct questions.
Difficulty: ${difficulty?.label || 'Standard'} — ${difficulty?.directive || ''}
${langDirective}
Return strict JSON:
{
  "topicTitle": "Short punchy quiz title",
  "sourceSummary": "1 concise summary sentence",
  "questions": [
    {
      "question": "Clear unambiguous question",
      "options": ["Choice A", "Choice B", "Choice C", "Choice D"],
      "correctIndex": 0,
      "explanation": "1-2 sentence explanation of why the correct option is right",
      "conceptTag": "1-3 word subtopic"
    }
  ]
}
Vary correctIndex naturally across 0..3.

${sourceBlock}`;

      const parsed = await runJsonInteraction(buildMultimodalInput(prompt, attachment));
      const questions = normalizeQuizQuestions(parsed.questions);
      if (!questions.length) {
        res.status(502).json({ error: 'AI did not return valid quiz questions. Please try again.' });
        return;
      }

      res.json({
        topicTitle: parsed.topicTitle || topic || 'Quiz Mode',
        sourceSummary: parsed.sourceSummary || '',
        questions,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not create quiz.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/analogy', async (req, res) => {
    try {
      const { kind, concept, topicTitle, language } = req.body ?? {};
      const parsed = await runJsonInteraction(
        `Fetch a famous daily-life ${kind || 'IDIOM'} in ${language || 'ENGLISH'} explaining "${concept}" (topic: "${topicTitle}"). Return JSON: {"expressionKind":"${kind || 'IDIOM'}","dailyExpression":"...","analogyTitle":"Think of it like...","explanation":"2 sentences"}`
      );
      res.json(parsed);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch analogy.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/refresh-card', async (req, res) => {
    try {
      const { card, topicTitle, language } = req.body ?? {};
      const parsed = await runJsonInteraction(
        `Regenerate and improve this ${card?.type || 'EXPLAIN'} flashcard for topic "${topicTitle}" in ${language || 'ENGLISH'}. Keep the same JSON shape as a single flashcard object: ${JSON.stringify(card)}`
      );
      const rawCard = Array.isArray(parsed)
        ? parsed[0]
        : Array.isArray(parsed?.cards)
        ? parsed.cards[0]
        : parsed?.card && typeof parsed.card === 'object'
        ? parsed.card
        : parsed;
      const normalized = normalizeDeckCards([rawCard])[0];
      if (!normalized) {
        res.status(502).json({ error: 'AI returned an invalid card format. Please try again.' });
        return;
      }
      res.json(normalized);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to refresh card.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/studio-image', async (req, res) => {
    try {
      const { prompt, aspectRatio, refBase64, refMime, model } = req.body ?? {};
      if (!String(prompt || '').trim()) {
        res.status(400).json({ error: 'Describe an image to create or edit.' });
        return;
      }

      const ai = getGeminiClient();
      const selectedModel =
        model === 'gemini-nano-banana-3' ? 'gemini-nano-banana-3' : 'gemini-3.1-flash-lite-image';

      const input =
        refBase64 && refMime
          ? [
              { type: 'image' as const, data: String(refBase64), mime_type: String(refMime) },
              { type: 'text' as const, text: `${prompt}. High studio quality.` },
            ]
          : `${prompt}. High studio quality.`;

      const interaction = await ai.interactions.create(
        {
          model: selectedModel,
          input,
          response_format: {
            type: 'image',
            aspect_ratio: aspectRatio || '9:16',
          },
          store: false,
        },
        { timeout: 25000, maxRetries: 0 }
      );

      const img = interaction.output_image;
      if (!img?.data) {
        res.status(502).json({ error: 'Image model did not return an image.' });
        return;
      }
      const mimeType = img.mime_type || 'image/png';
      res.json({
        dataUrl: `data:${mimeType};base64,${img.data}`,
        mimeType,
        base64: img.data,
      });
    } catch (err) {
      const rawMessage = err instanceof Error ? err.message : 'Image generation failed.';
      if (/429|limit:\s*0|RESOURCE_EXHAUSTED|too_many_requests|Free Tier/i.test(rawMessage)) {
        res.status(429).json({
          error:
            'Nano Banana image generation requires a billing-enabled Gemini API key in Settings > Secrets (free-tier keys have 0 quota for image models).',
        });
        return;
      }
      res.status(500).json({ error: rawMessage });
    }
  });

  app.post('/api/tts', async (req, res) => {
    try {
      const { text, language } = req.body ?? {};
      const cleanText = String(text || '').trim().slice(0, 1500);
      if (!cleanText) {
        res.status(400).json({ error: 'Nothing to read aloud.' });
        return;
      }

      const audioAi = getAudioGeminiClient();
      const isHinglish = language === 'HINGLISH';
      const modelsToTry = isHinglish
        ? ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts']
        : ['gemini-3.8-flash-lite-tts'];

      let lastErr: unknown = null;
      for (const model of modelsToTry) {
        try {
          const interaction = await audioAi.interactions.create(
            {
              model,
              input: [
                {
                  type: 'text',
                  text: cleanText,
                  annotations: [
                    {
                      type: 'speech_metadata',
                      style: isHinglish
                        ? 'Friendly, energetic young Indian male narrator named Bunty speaking natural conversational Hinglish with expressive warmth and crisp technical terms'
                        : 'Calm, articulate, warm male narrator named Adam explaining concepts clearly',
                    },
                  ],
                },
              ],
              response_format: { type: 'audio' },
              generation_config: {
                speech_config: [
                  isHinglish
                    ? { language: 'hi-IN', voice: 'Puck' }
                    : { language: 'en-US', voice: 'Charon' },
                ],
              },
              store: false,
            },
            { timeout: 15000, maxRetries: 0 }
          );

          const audio = interaction.output_audio;
          if (audio?.data) {
            res.json({
              mimeType: audio.mime_type || 'audio/wav',
              base64: audio.data,
              voiceName: isHinglish ? 'Bunty' : 'Adam',
            });
            return;
          }
        } catch (err) {
          lastErr = err;
        }
      }

      const message = lastErr instanceof Error ? lastErr.message : 'TTS audio generation failed.';
      res.status(502).json({ error: message });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate speech.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/aura-deck-final.html', (_req, res) => {
    const publicFile = path.resolve(__dirname, 'public', 'aura-deck-final.html');
    const prodFile = path.resolve(__dirname, 'dist', 'aura-deck-final.html');
    if (fs.existsSync(publicFile)) {
      res.sendFile(publicFile);
    } else if (fs.existsSync(prodFile)) {
      res.sendFile(prodFile);
    } else {
      res.status(404).send('aura-deck-final.html not found');
    }
  });

  app.get('/welcome.html', (_req, res) => {
    const publicFile = path.resolve(__dirname, 'public', 'welcome.html');
    const prodFile = path.resolve(__dirname, 'dist', 'welcome.html');
    if (fs.existsSync(publicFile)) {
      res.sendFile(publicFile);
    } else if (fs.existsSync(prodFile)) {
      res.sendFile(prodFile);
    } else {
      res.status(404).send('welcome.html not found');
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Aura Deck server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
