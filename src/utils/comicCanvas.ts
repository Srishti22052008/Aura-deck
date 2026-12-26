import type { ComicPanel, ComicStrip } from '../types/aura';
import { isSafeDataImageUrl } from './auraLogic';

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load panel image'));
    img.src = src;
  });
}

function drawPanelPlaceholder(
  ctx: CanvasRenderingContext2D,
  panel: ComicPanel,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const palettes = [
    ['#1D1540', '#3B1D5E', '#FFD166'],
    ['#0E2A47', '#1B1540', '#00F5D4'],
    ['#090814', '#122B3B', '#72EFDD'],
    ['#1B103D', '#0C3547', '#C77DFF'],
  ];
  const [c1, c2, accent] = palettes[(panel.panelNumber - 1) % palettes.length];
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, c1);
  grad.addColorStop(1, c2);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  ctx.fillStyle = accent;
  ctx.font = '700 22px "Space Grotesk", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(panel.title, x + w / 2, y + h / 2);
  ctx.textAlign = 'left';
}

export async function exportComicStripToPng(strip: ComicStrip): Promise<void> {
  const isSingle = strip.panels.length === 1;
  const cols = isSingle ? 1 : 2;
  const rows = isSingle ? 1 : Math.ceil(strip.panels.length / 2);

  const pad = 28;
  const headerH = 84;
  const gutter = 20;
  const panelW = isSingle ? 760 : 520;
  const artH = isSingle ? 520 : 380;
  const captionH = 96;
  const panelH = artH + captionH;

  const canvasW = pad * 2 + cols * panelW + (cols - 1) * gutter;
  const canvasH = headerH + pad + rows * panelH + (rows - 1) * gutter + pad;

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas export is unavailable in this browser.');

  // Outer comic page background
  ctx.fillStyle = '#090814';
  ctx.fillRect(0, 0, canvasW, canvasH);

  // Header bar
  ctx.fillStyle = '#F7F7FF';
  ctx.font = '700 30px "Space Grotesk", system-ui, sans-serif';
  ctx.fillText(strip.topicTitle || 'Aura Deck Comic', pad, 46);

  ctx.fillStyle = '#00F5D4';
  ctx.font = '600 14px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText(
    `Aura Deck · ${strip.styleLabel} · ${strip.isSample ? 'Sample Preview' : strip.modelLabel}`,
    pad,
    70
  );

  for (let i = 0; i < strip.panels.length; i++) {
    const panel = strip.panels[i];
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = pad + col * (panelW + gutter);
    const y = headerH + pad + row * (panelH + gutter);

    // Comic frame border
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x, y, panelW, panelH);

    // Art area
    const artX = x + 6;
    const artY = y + 6;
    const artW = panelW - 12;
    const artInnerH = artH - 6;

    if (panel.imageDataUrl && isSafeDataImageUrl(panel.imageDataUrl)) {
      try {
        const img = await loadImage(panel.imageDataUrl);
        const scale = Math.max(artW / img.width, artInnerH / img.height);
        const sw = artW / scale;
        const sh = artInnerH / scale;
        const sx = (img.width - sw) / 2;
        const sy = (img.height - sh) / 2;
        ctx.drawImage(img, sx, sy, sw, sh, artX, artY, artW, artInnerH);
      } catch {
        drawPanelPlaceholder(ctx, panel, artX, artY, artW, artInnerH);
      }
    } else {
      drawPanelPlaceholder(ctx, panel, artX, artY, artW, artInnerH);
    }

    // Panel number badge
    ctx.fillStyle = '#FFD166';
    ctx.strokeStyle = '#090814';
    ctx.lineWidth = 3;
    ctx.fillRect(artX + 10, artY + 10, 34, 30);
    ctx.strokeRect(artX + 10, artY + 10, 34, 30);
    ctx.fillStyle = '#090814';
    ctx.font = '700 16px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(panel.panelNumber), artX + 27, artY + 31);
    ctx.textAlign = 'left';

    // Caption strip
    const capY = y + artH;
    ctx.fillStyle = '#FFFDF5';
    ctx.fillRect(x + 6, capY, panelW - 12, captionH - 6);
    ctx.strokeStyle = '#090814';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 6, capY);
    ctx.lineTo(x + panelW - 6, capY);
    ctx.stroke();

    ctx.fillStyle = '#090814';
    ctx.font = '700 14px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(panel.title, x + 18, capY + 24);

    ctx.font = '600 15px "Plus Jakarta Sans", system-ui, sans-serif';
    const lines = wrapTextLines(ctx, panel.caption, panelW - 36);
    lines.forEach((line, li) => {
      ctx.fillText(line, x + 18, capY + 48 + li * 20);
    });

    // Outer thick comic ink border
    ctx.strokeStyle = '#090814';
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 2, y + 2, panelW - 4, panelH - 4);
  }

  const slug = (strip.topicTitle || 'comic')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);

  const link = document.createElement('a');
  link.download = `aura-comic-${slug || 'strip'}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
