import { useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import type { ImageEngineOption, StudioPhoto } from '../types/aura';
import { IMAGE_ENGINE_OPTIONS, STUDIO_RATIOS } from '../utils/auraLogic';
import { generateStudioImage } from '../services/api';

interface PhotoStudioOverlayProps {
  isOpen: boolean;
  selectedEngine: ImageEngineOption;
  onSelectEngine: (engine: ImageEngineOption) => void;
  onClose: () => void;
  onToast: (msg: string) => void;
}

type StudioMessage =
  | { id: string; kind: 'system'; text: string }
  | { id: string; kind: 'user'; text: string }
  | { id: string; kind: 'photo'; photo: StudioPhoto }
  | { id: string; kind: 'error'; text: string };

export function PhotoStudioOverlay({
  isOpen,
  selectedEngine,
  onSelectEngine,
  onClose,
  onToast,
}: PhotoStudioOverlayProps) {
  const [ratio, setRatio] = useState<string>('9:16');
  const [prompt, setPrompt] = useState('');
  const [refBase64, setRefBase64] = useState<string | null>(null);
  const [refMime, setRefMime] = useState<string | null>(null);
  const [refName, setRefName] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [messages, setMessages] = useState<StudioMessage[]>([
    {
      id: 'welcome',
      kind: 'system',
      text: 'Describe any scene, study diagram, or attach a reference photo to generate and edit images with Gemini Nano Banana models.',
    },
  ]);

  const refInputRef = useRef<HTMLInputElement>(null);
  const feedRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const handleRefFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      setRefBase64(result.split(',')[1] || null);
      setRefMime(file.type || 'image/jpeg');
      setRefName(file.name.slice(0, 12));
    };
    reader.readAsDataURL(file);
  };

  const clearRef = () => {
    setRefBase64(null);
    setRefMime(null);
    setRefName('');
    if (refInputRef.current) refInputRef.current.value = '';
  };

  const handleGenerate = async () => {
    const trimmed = prompt.trim();
    if (!trimmed || isGenerating) return;
    setMessages((prev) => [...prev, { id: `u_${Date.now()}`, kind: 'user', text: trimmed }]);
    setPrompt('');
    setIsGenerating(true);

    try {
      const img = await generateStudioImage({
        prompt: trimmed,
        aspectRatio: ratio,
        refBase64,
        refMime,
        model: selectedEngine.model,
      });
      const photo: StudioPhoto = {
        id: `p_${Date.now()}`,
        prompt: trimmed,
        dataUrl: img.dataUrl,
        mimeType: img.mimeType,
        base64: img.base64,
        engineLabel: selectedEngine.label,
      };
      setMessages((prev) => [...prev, { id: photo.id, kind: 'photo', photo }]);
      window.setTimeout(() => {
        if (feedRef.current) feedRef.current.scrollTop = feedRef.current.scrollHeight;
      }, 40);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Image generation failed.';
      setMessages((prev) => [...prev, { id: `err_${Date.now()}`, kind: 'error', text: msg }]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleGenerate();
  };

  return (
    <div className="overlay-screen" role="dialog" aria-modal="true" aria-label="Nano Banana Studio">
      <div className="flex h-full w-full max-w-[680px] flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--outline)] px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              className="icon-circle-btn h-10 w-10 shrink-0"
              aria-label="Back from Nano Banana Studio"
              onClick={onClose}
            >
              ←
            </button>
            <div className="min-w-0">
              <div className="font-display truncate text-[15px] font-bold">Nano Banana Studio</div>
              <div className="font-mono-aura truncate text-[11px] text-[var(--cyan)]">
                Visual Assistant
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {IMAGE_ENGINE_OPTIONS.map((eng) => (
              <button
                key={eng.id}
                type="button"
                className={`engine-chip ${selectedEngine.id === eng.id ? 'active' : ''}`}
                onClick={() => {
                  onSelectEngine(eng);
                  onToast(`Studio engine: ${eng.label}`);
                }}
              >
                {eng.shortLabel}
              </button>
            ))}
          </div>
        </div>

        <div ref={feedRef} className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
          {messages.map((m) => {
            if (m.kind === 'user') {
              return (
                <div key={m.id} className="studio-msg user text-[13.5px]">
                  {m.text}
                </div>
              );
            }
            if (m.kind === 'error') {
              return (
                <div
                  key={m.id}
                  className="rounded-2xl border border-[rgba(255,94,126,0.48)] bg-[rgba(255,94,126,0.14)] px-3.5 py-3 text-[13.5px] text-[var(--coral)]"
                >
                  {m.text}
                </div>
              );
            }
            if (m.kind === 'photo') {
              return (
                <div key={m.id} className="studio-msg">
                  <div className="font-mono-aura text-[11px] text-[var(--cyan)]">
                    Generated via {m.photo.engineLabel}
                  </div>
                  <img
                    src={m.photo.dataUrl}
                    alt={m.photo.prompt}
                    referrerPolicy="no-referrer"
                    className="mt-2 max-h-[360px] w-full rounded-[14px] bg-[#070611] object-contain"
                  />
                  <div className="mt-2 flex gap-2">
                    <a
                      className="mini-action-btn inline-block"
                      href={m.photo.dataUrl}
                      download={`nano_banana_${m.photo.id}.png`}
                    >
                      ⬇ Save PNG
                    </a>
                  </div>
                </div>
              );
            }
            return (
              <div key={m.id} className="studio-msg">
                <div className="text-[13.5px] leading-relaxed text-[var(--ink-muted)]">{m.text}</div>
              </div>
            );
          })}
        </div>

        <div className="border-t border-[var(--outline)] bg-[rgba(19,17,38,0.94)] px-4 pt-3 pb-4.5">
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            <span className="font-mono-aura text-[10.5px] text-[var(--ink-muted)]">RATIO:</span>
            {STUDIO_RATIOS.map((r) => (
              <button
                key={r}
                type="button"
                className={`engine-chip ${ratio === r ? 'active' : ''}`}
                onClick={() => setRatio(r)}
              >
                {r}
              </button>
            ))}
            <button
              type="button"
              className="mini-action-btn ml-auto"
              onClick={() => refInputRef.current?.click()}
            >
              📎 {refName || 'Reference'}
            </button>
            {refBase64 && (
              <button
                type="button"
                className="mini-action-btn"
                aria-label="Remove reference image"
                onClick={clearRef}
              >
                ✕
              </button>
            )}
            <input
              ref={refInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              aria-label="Attach reference photo"
              onChange={handleRefFile}
            />
          </div>

          <div className="flex gap-2">
            <label htmlFor="studioPromptInput" className="sr-only">
              Image generation prompt
            </label>
            <input
              id="studioPromptInput"
              type="text"
              className="compact-input h-11"
              placeholder="Describe an image to create or edit..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button
              type="button"
              className="btn-primary-grad h-11 w-auto rounded-[14px] px-4.5 text-[14px]"
              disabled={isGenerating}
              onClick={handleGenerate}
            >
              {isGenerating ? '...' : 'Create'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
