import { SlideItem } from '../data/slidesData';

export interface VideoExportOptions {
  slides: SlideItem[];
  theme: 'light' | 'dark';
  secondsPerSlide?: number;
  onProgress?: (pct: number, statusText: string) => void;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function renderSlideFrame(
  ctx: CanvasRenderingContext2D,
  slide: SlideItem,
  slideIndex: number,
  totalSlides: number,
  slideProgress: number,
  isDark: boolean
) {
  const W = 1280;
  const H = 720;

  const bg = isDark ? '#090C12' : '#FFFFFF';
  const surface = isDark ? '#0F141D' : '#F8FAFC';
  const border = isDark ? '#1E2736' : '#E2E8F0';
  const ink = isDark ? '#F8FAFC' : '#0F172A';
  const muted = isDark ? '#94A3B8' : '#475569';
  const accent = isDark ? '#2DD4BF' : '#0D9488';

  // Fade-in entrance easing on the first 12% of each slide
  const enterAlpha = Math.min(1, slideProgress / 0.12);
  const enterShift = (1 - enterAlpha) * 14;

  // Base background
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural corner grid accent
  ctx.strokeStyle = isDark ? 'rgba(45, 212, 191, 0.06)' : 'rgba(13, 148, 136, 0.06)';
  ctx.lineWidth = 1;
  for (let gx = 80; gx < W; gx += 80) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, H);
    ctx.stroke();
  }

  ctx.save();
  ctx.globalAlpha = enterAlpha;
  ctx.translate(0, enterShift);

  // Header metadata row
  ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = accent;
  ctx.fillText(`${slide.number}  ·  ${slide.kicker}`, 72, 78);

  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillStyle = muted;
  const brandLabel = 'openai-agents-python';
  const brandWidth = ctx.measureText(brandLabel).width;
  ctx.fillText(brandLabel, W - 72 - brandWidth, 78);

  // Divider line
  ctx.strokeStyle = border;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(72, 102);
  ctx.lineTo(W - 72, 102);
  ctx.stroke();

  // Slide Title
  ctx.font = '700 44px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = ink;
  const titleLines = wrapText(ctx, slide.title, W - 144);
  let cursorY = 166;
  for (const line of titleLines.slice(0, 2)) {
    ctx.fillText(line, 72, cursorY);
    cursorY += 54;
  }

  // Subtitle
  ctx.font = '400 21px "DM Sans", system-ui, sans-serif';
  ctx.fillStyle = muted;
  const subLines = wrapText(ctx, slide.subtitle, W - 200);
  cursorY += 8;
  for (const line of subLines.slice(0, 2)) {
    ctx.fillText(line, 72, cursorY);
    cursorY += 32;
  }

  const contentTop = cursorY + 26;

  // Layout-specific body content
  if (slide.code) {
    // Two-column code + output panel
    const leftW = 680;
    const rightX = 72 + leftW + 28;
    const rightW = W - 72 - rightX;
    const boxH = 310;

    drawRoundedRect(ctx, 72, contentTop, leftW, boxH, 14);
    ctx.fillStyle = surface;
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.stroke();

    ctx.font = '600 14px "JetBrains Mono", monospace';
    ctx.fillStyle = accent;
    ctx.fillText(slide.code.filename, 96, contentTop + 32);

    ctx.font = '400 15px "JetBrains Mono", monospace';
    ctx.fillStyle = ink;
    slide.code.lines.slice(0, 11).forEach((line, idx) => {
      ctx.fillText(line, 96, contentTop + 66 + idx * 21);
    });

    // Right Output Panel
    drawRoundedRect(ctx, rightX, contentTop, rightW, boxH, 14);
    ctx.fillStyle = surface;
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.stroke();

    ctx.font = '600 14px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = muted;
    ctx.fillText('Execution Output', rightX + 24, contentTop + 34);

    ctx.font = '400 15px "JetBrains Mono", monospace';
    ctx.fillStyle = slide.layout === 'guardrails' ? '#F43F5E' : accent;
    const outLines = (slide.code.output ?? '').split('\n');
    let outY = contentTop + 72;
    for (const rawLine of outLines) {
      const wrapped = wrapText(ctx, rawLine, rightW - 48);
      for (const wl of wrapped) {
        ctx.fillText(wl, rightX + 24, outY);
        outY += 24;
      }
      if (!rawLine) outY += 12;
    }
  } else if (slide.bullets && slide.bullets.length > 0) {
    const cols = slide.bullets.length >= 4 ? 2 : 1;
    const gap = 20;
    const cardW = cols === 2 ? (W - 144 - gap) / 2 : W - 144;
    const cardH = cols === 2 ? 124 : 86;

    slide.bullets.slice(0, 5).forEach((item, idx) => {
      const col = cols === 2 ? idx % 2 : 0;
      const row = cols === 2 ? Math.floor(idx / 2) : idx;
      const x = 72 + col * (cardW + gap);
      const y = contentTop + row * (cardH + 16);

      if (y + cardH > H - 72) return;

      drawRoundedRect(ctx, x, y, cardW, cardH, 12);
      ctx.fillStyle = surface;
      ctx.fill();
      ctx.strokeStyle = border;
      ctx.stroke();

      ctx.font = '600 19px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillStyle = ink;
      ctx.fillText(item.label, x + 22, y + 36);

      ctx.font = '400 16px "DM Sans", system-ui, sans-serif';
      ctx.fillStyle = muted;
      const descLines = wrapText(ctx, item.detail, cardW - 44);
      descLines.slice(0, 2).forEach((dl, di) => {
        ctx.fillText(dl, x + 22, y + 66 + di * 24);
      });
    });
  } else if (slide.metrics) {
    const gap = 24;
    const cardW = (W - 144 - gap * (slide.metrics.length - 1)) / slide.metrics.length;
    const cardH = 156;
    const y = contentTop + 28;

    slide.metrics.forEach((m, idx) => {
      const x = 72 + idx * (cardW + gap);
      drawRoundedRect(ctx, x, y, cardW, cardH, 14);
      ctx.fillStyle = surface;
      ctx.fill();
      ctx.strokeStyle = border;
      ctx.stroke();

      ctx.font = '700 30px "JetBrains Mono", monospace';
      ctx.fillStyle = accent;
      ctx.fillText(m.value, x + 26, y + 68);

      ctx.font = '400 17px "DM Sans", system-ui, sans-serif';
      ctx.fillStyle = muted;
      const mLines = wrapText(ctx, m.label, cardW - 52);
      mLines.slice(0, 2).forEach((ml, mi) => {
        ctx.fillText(ml, x + 26, y + 108 + mi * 24);
      });
    });
  }

  ctx.restore();

  // Bottom progress bar & slide counter
  const overallProgress = (slideIndex + slideProgress) / totalSlides;
  ctx.fillStyle = border;
  ctx.fillRect(0, H - 6, W, 6);
  ctx.fillStyle = accent;
  ctx.fillRect(0, H - 6, W * overallProgress, 6);

  ctx.font = '500 14px "JetBrains Mono", monospace';
  ctx.fillStyle = muted;
  ctx.fillText(`Slide ${slideIndex + 1} / ${totalSlides}`, 72, H - 26);
}

export async function exportPresentationToWebM({
  slides,
  theme,
  secondsPerSlide = 3.5,
  onProgress,
}: VideoExportOptions): Promise<Blob> {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('Your browser does not support in-browser WebM video recording.');
  }

  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context.');
  }

  const mimeCandidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  const mimeType =
    mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';

  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: 4_500_000,
  });

  const chunks: Blob[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const stopped = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
    recorder.onerror = () => reject(new Error('Video recording failed.'));
  });

  recorder.start();

  const fps = 30;
  const frameIntervalMs = 1000 / fps;
  const framesPerSlide = Math.round(secondsPerSlide * fps);
  const totalFrames = slides.length * framesPerSlide;
  let rendered = 0;

  for (let sIdx = 0; sIdx < slides.length; sIdx++) {
    const slide = slides[sIdx];
    for (let f = 0; f < framesPerSlide; f++) {
      const slideProgress = f / framesPerSlide;
      renderSlideFrame(ctx, slide, sIdx, slides.length, slideProgress, theme === 'dark');
      rendered++;
      if (f % 6 === 0 || f === framesPerSlide - 1) {
        const pct = Math.round((rendered / totalFrames) * 100);
        onProgress?.(pct, `Rendering slide ${sIdx + 1} of ${slides.length} (${pct}%)`);
      }
      await new Promise((r) => window.setTimeout(r, frameIntervalMs));
    }
  }

  recorder.stop();
  stream.getTracks().forEach((t) => t.stop());
  onProgress?.(100, 'Finalizing WebM video...');
  return stopped;
}
