import { synthesizeSpeechAudio } from '../services/api';
import type { LanguageMode } from '../types/aura';

let activeAudio: HTMLAudioElement | null = null;
let activeAbort: AbortController | null = null;
let activeAudioPlaying = false;
let playbackGen = 0;
let unlockedAudioCtx: AudioContext | null = null;

const ttsCache = new Map<string, string>();

export function unlockSpeechAudio(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      if (!unlockedAudioCtx) {
        unlockedAudioCtx = new AudioCtx();
      }
      if (unlockedAudioCtx.state === 'suspended') {
        void unlockedAudioCtx.resume().catch(() => undefined);
      }
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
  } catch {
    // Ignore audio context unlock restrictions
  }
}

function cleanupAudioOnly(): void {
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.src = '';
    } catch {
      // Ignore cleanup errors
    }
    activeAudio = null;
  }
  activeAudioPlaying = false;
}

export function stopSpeech(): void {
  playbackGen += 1;
  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }
  cleanupAudioOnly();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function isSpeaking(): boolean {
  const synthActive =
    typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.speaking;
  return activeAudioPlaying || Boolean(activeAbort) || synthActive;
}

function speakWithBrowserSynthesis(
  text: string,
  language: LanguageMode,
  gen: number,
  onDone?: () => void
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) {
    if (gen === playbackGen) onDone?.();
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();

  if (language === 'HINGLISH') {
    const buntyVoice =
      voices.find(
        (v) =>
          /(hi-IN|en-IN)/i.test(v.lang) &&
          /male|rishi|prabhat|madhur|neerja|india/i.test(`${v.name} ${v.lang}`)
      ) ||
      voices.find((v) => /(hi-IN|en-IN)/i.test(v.lang)) ||
      voices.find((v) => /en/i.test(v.lang));
    if (buntyVoice) utterance.voice = buntyVoice;
    utterance.lang = buntyVoice?.lang || 'en-IN';
    utterance.pitch = 1.04;
    utterance.rate = 1.02;
  } else {
    const adam =
      voices.find(
        (v) => /en/i.test(v.lang) && /male|david|daniel|alex|google uk english male/i.test(v.name)
      ) || voices.find((v) => /en/i.test(v.lang));
    if (adam) utterance.voice = adam;
    utterance.pitch = 0.88;
    utterance.rate = 0.96;
  }

  utterance.onend = () => {
    if (gen === playbackGen) onDone?.();
  };
  utterance.onerror = () => {
    if (gen === playbackGen) onDone?.();
  };
  window.speechSynthesis.speak(utterance);
}

function base64ToDataUrl(base64: string, mimeType: string): string {
  return `data:${mimeType};base64,${base64}`;
}

async function playDataUrl(dataUrl: string, gen: number, onDone?: () => void): Promise<void> {
  if (typeof Audio === 'undefined') {
    throw new Error('Audio playback unavailable');
  }
  const audio = new Audio(dataUrl);
  activeAudio = audio;
  activeAudioPlaying = true;

  audio.onended = () => {
    cleanupAudioOnly();
    if (gen === playbackGen) onDone?.();
  };
  audio.onerror = () => {
    cleanupAudioOnly();
    if (gen === playbackGen) onDone?.();
  };

  await audio.play();
}

export function speakText(
  text: string,
  onDone?: () => void,
  language: LanguageMode = 'ENGLISH'
): void {
  const cleanText = text.trim();
  if (!cleanText || typeof window === 'undefined') {
    onDone?.();
    return;
  }

  stopSpeech();
  const gen = playbackGen;

  if (language === 'HINGLISH') {
    const cacheKey = `BUNTY:${cleanText}`;
    const cachedUrl = ttsCache.get(cacheKey);
    if (cachedUrl) {
      void playDataUrl(cachedUrl, gen, onDone).catch(() => {
        cleanupAudioOnly();
        if (gen === playbackGen) {
          speakWithBrowserSynthesis(cleanText, 'HINGLISH', gen, onDone);
        }
      });
      return;
    }

    const controller = new AbortController();
    activeAbort = controller;
    void synthesizeSpeechAudio({ text: cleanText, language: 'HINGLISH' }, controller.signal)
      .then((res) => {
        if (activeAbort === controller) activeAbort = null;
        if (gen !== playbackGen || controller.signal.aborted) return;
        const dataUrl = base64ToDataUrl(res.base64, res.mimeType || 'audio/wav');
        if (ttsCache.size >= 20) {
          const oldest = ttsCache.keys().next().value;
          if (oldest) ttsCache.delete(oldest);
        }
        ttsCache.set(cacheKey, dataUrl);
        return playDataUrl(dataUrl, gen, onDone);
      })
      .catch((err) => {
        if (activeAbort === controller) activeAbort = null;
        cleanupAudioOnly();
        if (controller.signal.aborted || gen !== playbackGen) return;
        if (err instanceof DOMException && err.name === 'AbortError') return;
        speakWithBrowserSynthesis(cleanText, 'HINGLISH', gen, onDone);
      });
    return;
  }

  speakWithBrowserSynthesis(cleanText, 'ENGLISH', gen, onDone);
}
