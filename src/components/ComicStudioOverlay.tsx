import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type {
  ComicMode,
  ComicModelOption,
  ComicPanel,
  ComicStrip,
  ComicStyleOption,
  LanguageMode,
} from '../types/aura';
import {
  COMIC_MODEL_OPTIONS,
  COMIC_STYLE_OPTIONS,
  DEMO_COMIC_STRIP,
  isSafeDataImageUrl,
} from '../utils/auraLogic';
import { fetchHealth, generateComicPanel, generateComicScript } from '../services/api';
import { exportComicStripToPng } from '../utils/comicCanvas';
import { SampleComicArt } from './SampleComicArt';

interface ComicStudioOverlayProps {
  isOpen: boolean;
  language: LanguageMode;
  selectedModel: ComicModelOption;
  onSelectModel: (model: ComicModelOption) => void;
  onClose: () => void;
  onToast: (msg: string) => void;
}

const COMIC_SPARKS = [
  'How TCP Handshake Works',
  'Photosynthesis Battle',
  'Newton’s Third Law',
  'Binary Search Quest',
];

export function ComicStudioOverlay({
  isOpen,
  language,
  selectedModel,
  onSelectModel,
  onClose,
  onToast,
}: ComicStudioOverlayProps) {
  const [comicMode, setComicMode] = useState<ComicMode>('STRIP_4');
  const [selectedStyle, setSelectedStyle] = useState<ComicStyleOption>(COMIC_STYLE_OPTIONS[0]);
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [strips, setStrips] = useState<ComicStrip[]>([]);
  const [hasCloudflare, setHasCloudflare] = useState<boolean | null>(null);
  const [exportingId, setExportingId] = useState<string | null>(null);

  const feedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    fetchHealth()
      .then((h) => {
        if (active) setHasCloudflare(h.hasCloudflareConfig);
      })
      .catch(() => {
        if (active) setHasCloudflare(null);
      });
    return () => {
      active = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const updatePanel = (stripId: string, panelNumber: number, patch: Partial<ComicPanel>) => {
    setStrips((prev) =>
      prev.map((strip) => {
        if (strip.id !== stripId) return strip;
        return {
          ...strip,
          panels: strip.panels.map((p) =>
            p.panelNumber === panelNumber ? { ...p, ...patch } : p
          ),
        };
      })
    );
  };

  const renderPanelImage = async (
    stripId: string,
    panel: ComicPanel,
    styleId: string,
    modelId: string
  ) => {
    updatePanel(stripId, panel.panelNumber, { isLoading: true, error: undefined });
    try {
      const img = await generateComicPanel({
        prompt: panel.visualPrompt,
        styleId,
        modelId,
      });
      if (!isSafeDataImageUrl(img.dataUrl)) {
        throw new Error('Server returned an invalid image payload.');
      }
      updatePanel(stripId, panel.panelNumber, {
        imageDataUrl: img.dataUrl,
        isLoading: false,
        error: undefined,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Panel generation failed.';
      updatePanel(stripId, panel.panelNumber, { isLoading: false, error: message });
    }
  };

  const handleGenerateComic = async () => {
    const cleanPrompt = prompt.trim();
    if (!cleanPrompt || isGenerating) {
      if (!cleanPrompt) onToast('Enter a topic or scene for your comic first.');
      return;
    }

    setErrorMsg('');
    setIsGenerating(true);
    const stripId = `comic_${Date.now()}`;

    try {
      let topicTitle = cleanPrompt;
      let panels: ComicPanel[] = [];

      if (comicMode === 'STRIP_4') {
        setStatusText('Writing 4-panel comic script...');
        const script = await generateComicScript({
          prompt: cleanPrompt,
          styleId: selectedStyle.id,
          language,
        });
        topicTitle = script.topicTitle || cleanPrompt;
        panels = script.panels.map((p) => ({
          ...p,
          isLoading: true,
        }));
      } else {
        panels = [
          {
            panelNumber: 1,
            title: cleanPrompt.slice(0, 48),
            caption: cleanPrompt.slice(0, 140),
            visualPrompt: cleanPrompt,
            isLoading: true,
          },
        ];
      }

      const newStrip: ComicStrip = {
        id: stripId,
        topicTitle,
        styleId: selectedStyle.id,
        styleLabel: selectedStyle.label,
        modelId: selectedModel.id,
        modelLabel: selectedModel.label,
        mode: comicMode,
        language,
        panels,
      };

      setStrips((prev) => [newStrip, ...prev]);
      setPrompt('');

      // Generate panels sequentially to stay friendly to Cloudflare free-tier rate limits
      for (let i = 0; i < panels.length; i++) {
        setStatusText(`Drawing panel ${i + 1} of ${panels.length} via ${selectedModel.label}...`);
        await renderPanelImage(stripId, panels[i], selectedStyle.id, selectedModel.id);
      }

      window.setTimeout(() => {
        if (feedRef.current) feedRef.current.scrollTop = 0;
      }, 60);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not create comic.';
      setErrorMsg(msg);
    } finally {
      setIsGenerating(false);
      setStatusText('');
    }
  };

  const handleLoadSample = () => {
    setErrorMsg('');
    setStrips((prev) => {
      const rest = prev.filter((s) => s.id !== DEMO_COMIC_STRIP.id);
      return [{ ...DEMO_COMIC_STRIP, styleLabel: selectedStyle.label }, ...rest];
    });
    if (feedRef.current) feedRef.current.scrollTop = 0;
    onToast('Loaded sample 4-panel comic preview.');
  };

  const handleExportStrip = async (strip: ComicStrip) => {
    setExportingId(strip.id);
    try {
      await exportComicStripToPng(strip);
      onToast('Comic strip saved as PNG.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Could not export PNG.');
    } finally {
      setExportingId(null);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleGenerateComic();
  };

  return (
    <div className="overlay-screen" role="dialog" aria-modal="true" aria-label="AI Comic Studio">
      <div className="flex h-full w-full max-w-[1340px] flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-[var(--outline)] px-4 py-3 lg:px-6 lg:py-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              className="icon-circle-btn h-11 w-11 shrink-0"
              aria-label="Back from AI Comic Studio"
              onClick={onClose}
            >
              ←
            </button>
            <div className="min-w-0">
              <div className="font-display truncate text-[16px] font-bold lg:text-[18px]">AI Comic Studio</div>
              <div className="font-mono-aura truncate text-[11px] text-[var(--cyan)]">
                Cloudflare Workers AI
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5" role="group" aria-label="Cloudflare model">
            {COMIC_MODEL_OPTIONS.map((model) => (
              <button
                key={model.id}
                type="button"
                className={`engine-chip min-h-[36px] ${selectedModel.id === model.id ? 'active' : ''}`}
                aria-pressed={selectedModel.id === model.id}
                onClick={() => {
                  onSelectModel(model);
                  onToast(`Comic model: ${model.label}`);
                }}
              >
                {model.shortLabel}
              </button>
            ))}
          </div>
        </header>

        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          {/* Desktop Left Controls Sidebar */}
          <aside
            className="hidden lg:flex w-[332px] shrink-0 flex-col gap-3.5 border-r border-[var(--outline)] bg-[rgba(13,11,28,0.72)] p-5 overflow-y-auto"
            aria-label="Comic studio controls"
          >
            <div>
              <div className="text-[12px] font-semibold text-[var(--ink-muted)] mb-1.5">
                Layout Mode
              </div>
              <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[var(--outline)] bg-[rgba(9,8,20,0.75)] p-1" role="group" aria-label="Comic layout mode desktop">
                <button
                  type="button"
                  className={`engine-chip min-h-[34px] border-0 justify-center rounded-lg ${comicMode === 'STRIP_4' ? 'active' : ''}`}
                  aria-pressed={comicMode === 'STRIP_4'}
                  onClick={() => setComicMode('STRIP_4')}
                >
                  4-Panel Strip
                </button>
                <button
                  type="button"
                  className={`engine-chip min-h-[34px] border-0 justify-center rounded-lg ${comicMode === 'SINGLE' ? 'active' : ''}`}
                  aria-pressed={comicMode === 'SINGLE'}
                  onClick={() => setComicMode('SINGLE')}
                >
                  Single Panel
                </button>
              </div>
            </div>

            <div>
              <div className="text-[12px] font-semibold text-[var(--ink-muted)] mb-1.5">
                Art Style
              </div>
              <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Comic art style desktop">
                {COMIC_STYLE_OPTIONS.map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    className={`engine-chip min-h-[36px] rounded-xl ${selectedStyle.id === style.id ? 'active' : ''}`}
                    aria-pressed={selectedStyle.id === style.id}
                    onClick={() => setSelectedStyle(style)}
                  >
                    {style.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="comicPromptDesktop" className="text-[12px] font-semibold text-[var(--ink-muted)]">
                Topic or Scene Prompt
              </label>
              <textarea
                id="comicPromptDesktop"
                className="prompt-box min-h-[96px] p-3 text-[14px]"
                placeholder={
                  comicMode === 'STRIP_4'
                    ? 'Enter a study topic for a 4-panel comic...'
                    : 'Describe a single comic panel to draw...'
                }
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
              <button
                type="button"
                className="btn-primary-grad h-11 rounded-[14px] text-[14px]"
                disabled={isGenerating}
                onClick={handleGenerateComic}
              >
                {isGenerating ? 'Drawing...' : 'Generate Comic'}
              </button>
            </div>

            <div className="border-t border-[rgba(51,45,92,0.65)] pt-3.5 flex flex-col gap-2">
              <span className="font-mono-aura text-[11px] font-semibold text-[var(--ink-muted)]">
                QUICK IDEAS
              </span>
              <div className="flex flex-wrap gap-1.5">
                {COMIC_SPARKS.map((spark) => (
                  <button
                    key={spark}
                    type="button"
                    className="spark-chip px-3 py-1.5 text-[12px]"
                    onClick={() => setPrompt(spark)}
                  >
                    {spark}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="mini-action-btn mt-1 min-h-[40px] border-[rgba(0,245,212,0.5)] text-[var(--cyan)]"
                onClick={handleLoadSample}
              >
                Preview Sample Comic →
              </button>
            </div>
          </aside>

          {/* Main Gallery Canvas */}
          <div ref={feedRef} className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 lg:p-7">
            {hasCloudflare === false && (
              <div className="rounded-2xl border border-[rgba(255,209,102,0.45)] bg-[rgba(255,209,102,0.1)] px-4 py-3 text-[13px] leading-relaxed text-[var(--ink)]">
                <span className="font-semibold text-[var(--amber)]">Cloudflare setup needed: </span>
                Add <code className="font-mono-aura text-[var(--cyan)]">CLOUDFLARE_ACCOUNT_ID</code> and{' '}
                <code className="font-mono-aura text-[var(--cyan)]">CLOUDFLARE_API_TOKEN</code> in your
                server environment variables (Render or AI Studio Secrets) to generate live AI artwork.
                You can preview the sample strip below right away.
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-2xl border border-[rgba(255,94,126,0.48)] bg-[rgba(255,94,126,0.14)] px-4 py-3 text-[13.5px] text-[var(--coral)]"
              >
                {errorMsg}
              </div>
            )}

            {statusText && (
              <div
                role="status"
                aria-live="polite"
                className="flex items-center gap-2.5 rounded-2xl border border-[rgba(0,245,212,0.35)] bg-[rgba(0,245,212,0.08)] px-4 py-2.5 text-[13px] text-[var(--cyan)]"
              >
                <span className="spinner" aria-hidden="true" />
                <span>{statusText}</span>
              </div>
            )}

            {strips.length === 0 ? (
              <div className="comic-welcome lg:my-auto lg:mx-auto lg:w-full lg:max-w-[680px] lg:p-10">
                <h2 className="font-display text-[22px] font-bold text-[var(--ink)] lg:text-[28px]">
                  Turn any concept into a comic strip
                </h2>
                <p className="mt-2 max-w-[560px] text-[14px] leading-relaxed text-[var(--ink-muted)] lg:text-[15.5px]">
                  Create a 4-panel educational story or a fast single panel using open image models on
                  Cloudflare Workers AI ({selectedModel.label}). Captions follow your selected language
                  ({language === 'HINGLISH' ? 'Hinglish' : 'English'}).
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {COMIC_SPARKS.map((spark) => (
                    <button
                      key={spark}
                      type="button"
                      className="spark-chip min-h-[40px]"
                      onClick={() => setPrompt(spark)}
                    >
                      {spark}
                    </button>
                  ))}
                </div>

                <div className="mt-6">
                  <button
                    type="button"
                    className="mini-action-btn min-h-[44px] border-[rgba(0,245,212,0.5)] px-5 text-[var(--cyan)]"
                    onClick={handleLoadSample}
                  >
                    Preview Sample Comic →
                  </button>
                </div>
              </div>
            ) : (
              strips.map((strip) => (
                <section key={strip.id} className="comic-strip-card lg:p-5" aria-label={strip.topicTitle}>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-display truncate text-[18px] font-bold text-[var(--ink)] lg:text-[20px]">
                        {strip.topicTitle}
                      </h3>
                      <div className="font-mono-aura mt-0.5 text-[11.5px] text-[var(--ink-muted)]">
                        <span>{strip.styleLabel}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{strip.isSample ? 'Sample Preview' : strip.modelLabel}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{strip.panels.length} {strip.panels.length === 1 ? 'panel' : 'panels'}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="mini-action-btn min-h-[40px] border-[rgba(0,245,212,0.5)] px-4 text-[var(--cyan)]"
                        disabled={exportingId === strip.id}
                        onClick={() => handleExportStrip(strip)}
                      >
                        {exportingId === strip.id ? 'Saving...' : 'Download PNG'}
                      </button>
                    </div>
                  </div>

                  <div
                    className={`grid gap-3.5 ${
                      strip.panels.length === 1 ? 'grid-cols-1 max-w-[600px]' : 'grid-cols-1 sm:grid-cols-2'
                    }`}
                  >
                    {strip.panels.map((panel) => {
                      const safeUrl = isSafeDataImageUrl(panel.imageDataUrl)
                        ? panel.imageDataUrl
                        : undefined;
                      return (
                        <article key={panel.panelNumber} className="comic-panel">
                          <div className="comic-panel-art">
                            <span className="comic-panel-num" aria-label={`Panel ${panel.panelNumber}`}>
                              {panel.panelNumber}
                            </span>
                            {panel.isLoading ? (
                              <div className="flex h-full flex-col items-center justify-center gap-2 text-[var(--cyan)]">
                                <span className="spinner" aria-hidden="true" />
                                <span className="font-mono-aura text-[11px]">Inking panel...</span>
                              </div>
                            ) : safeUrl ? (
                              <img
                                src={safeUrl}
                                alt={`${panel.title}: ${panel.caption}`}
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover"
                              />
                            ) : panel.sampleArtId ? (
                              <SampleComicArt artId={panel.sampleArtId} title={panel.title} />
                            ) : (
                              <div className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center">
                                <p className="text-[12.5px] leading-snug text-[var(--coral)]">
                                  {panel.error || 'Artwork could not be generated.'}
                                </p>
                                <button
                                  type="button"
                                  className="mini-action-btn min-h-[38px] border-[rgba(0,245,212,0.5)] text-[var(--cyan)]"
                                  onClick={() =>
                                    renderPanelImage(
                                      strip.id,
                                      panel,
                                      strip.styleId,
                                      strip.modelId
                                    )
                                  }
                                >
                                  Retry Panel
                                </button>
                              </div>
                            )}
                          </div>

                          <div className="comic-panel-caption">
                            <div className="text-[12px] font-bold text-[#1A1633]">{panel.title}</div>
                            <p className="mt-0.5 text-[13px] font-semibold leading-snug text-[#090814]">
                              {panel.caption}
                            </p>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              ))
            )}
          </div>
        </div>

        {/* Mobile Bottom Composer Bar */}
        <div className="border-t border-[var(--outline)] bg-[rgba(19,17,38,0.96)] px-4 pt-2.5 pb-3.5 lg:hidden">
          <div className="mb-2 flex items-center gap-1.5 overflow-x-auto pb-1">
            <div className="flex shrink-0 items-center gap-1 rounded-full border border-[var(--outline)] bg-[rgba(9,8,20,0.75)] p-0.5" role="group" aria-label="Comic layout mode">
              <button
                type="button"
                className={`engine-chip min-h-[34px] border-0 ${comicMode === 'STRIP_4' ? 'active' : ''}`}
                aria-pressed={comicMode === 'STRIP_4'}
                onClick={() => setComicMode('STRIP_4')}
              >
                4-Panel Strip
              </button>
              <button
                type="button"
                className={`engine-chip min-h-[34px] border-0 ${comicMode === 'SINGLE' ? 'active' : ''}`}
                aria-pressed={comicMode === 'SINGLE'}
                onClick={() => setComicMode('SINGLE')}
              >
                Single Panel
              </button>
            </div>

            <div className="flex shrink-0 items-center gap-1.5" role="group" aria-label="Comic art style">
              {COMIC_STYLE_OPTIONS.map((style) => (
                <button
                  key={style.id}
                  type="button"
                  className={`engine-chip min-h-[34px] ${selectedStyle.id === style.id ? 'active' : ''}`}
                  aria-pressed={selectedStyle.id === style.id}
                  onClick={() => setSelectedStyle(style)}
                >
                  {style.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <label htmlFor="comicPromptInput" className="sr-only">
              Comic topic or scene description
            </label>
            <input
              id="comicPromptInput"
              type="text"
              className="compact-input h-11"
              placeholder={
                comicMode === 'STRIP_4'
                  ? 'Enter a study topic for a 4-panel comic...'
                  : 'Describe a single comic panel to draw...'
              }
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button
              type="button"
              className="btn-primary-grad h-11 w-auto shrink-0 rounded-[14px] px-5 text-[14px]"
              disabled={isGenerating}
              onClick={handleGenerateComic}
            >
              {isGenerating ? 'Drawing...' : 'Generate'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
