import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Film,
  Grid2x2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  PRESENTATION_SLIDES,
  SlideItem,
  TOTAL_DURATION_SEC,
} from '../data/slidesData';
import { exportPresentationToWebM } from '../lib/videoExporter';
import { SyntaxHighlighter } from './SyntaxHighlighter';

interface PresentationStudioProps {
  theme: 'light' | 'dark';
  onBackToDocs: () => void;
}

function formatTime(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const SlideVisualCanvas: React.FC<{ slide: SlideItem }> = ({ slide }) => {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-white p-6 sm:p-10 lg:p-12 dark:bg-[#0B0F17]">
      {/* Subtle architectural vertical hairline grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35] dark:opacity-[0.2]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(148,163,184,0.14) 1px, transparent 1px)',
          backgroundSize: '88px 100%',
        }}
      />

      {/* Top Slide Header */}
      <div className="relative z-10 flex items-center justify-between gap-4 border-b border-slate-200 pb-3.5 dark:border-slate-800">
        <div className="flex items-center gap-2 text-xs font-semibold text-teal-700 dark:text-teal-400">
          <span className="font-mono tabular-nums">{slide.number}</span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            ·
          </span>
          <span>{slide.kicker}</span>
        </div>
        <span className="font-mono text-xs text-slate-400 dark:text-slate-500">
          openai-agents-python
        </span>
      </div>

      {/* Main Slide Content */}
      <div className="relative z-10 my-auto py-5">
        <h2 className="max-w-4xl font-display text-2xl font-bold leading-[1.15] tracking-tight text-slate-950 sm:text-3xl lg:text-[2.35rem] dark:text-white">
          {slide.title}
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
          {slide.subtitle}
        </p>

        {/* Hero Metrics */}
        {slide.layout === 'hero' && slide.metrics && (
          <div className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            {slide.metrics.map((m) => (
              <div
                key={m.value}
                className="rounded-xl border border-slate-200 bg-slate-50/90 p-4 sm:p-5 dark:border-slate-800 dark:bg-[#111622]"
              >
                <div className="font-mono text-lg font-bold text-teal-700 sm:text-xl dark:text-teal-300">
                  {m.value}
                </div>
                <div className="mt-1.5 text-xs text-slate-600 sm:text-sm dark:text-slate-400">
                  {m.label}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 2x2 Pillars / Tools Grid */}
        {(slide.layout === 'pillars' || slide.layout === 'tools-grid') &&
          slide.bullets && (
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {slide.bullets.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#111622]"
                >
                  <div className="font-display text-sm font-semibold text-slate-950 dark:text-white">
                    {item.label}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-[13px] dark:text-slate-400">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          )}

        {/* Code Split (Quickstart & Guardrails) */}
        {(slide.layout === 'code-split' || slide.layout === 'guardrails') &&
          slide.code && (
            <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-[1.35fr_1fr]">
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-[#F8FAFC] dark:border-slate-800 dark:bg-[#090C12]">
                <div className="border-b border-slate-200 px-3.5 py-2 font-mono text-[11px] font-medium text-teal-700 dark:border-slate-800 dark:text-teal-400">
                  {slide.code.filename}
                </div>
                <div className="max-h-[250px] overflow-auto">
                  <SyntaxHighlighter
                    code={slide.code.lines.join('\n')}
                    language="python"
                    showLineNumbers={false}
                  />
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#111622]">
                <div>
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Runtime Output
                  </div>
                  <pre
                    className={`mt-3 font-mono text-xs leading-relaxed whitespace-pre-wrap ${
                      slide.layout === 'guardrails'
                        ? 'text-rose-700 dark:text-rose-300'
                        : 'text-teal-800 dark:text-teal-300'
                    }`}
                  >
                    {slide.code.output}
                  </pre>
                </div>
                <div className="mt-4 border-t border-slate-200 pt-3 font-mono text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  {slide.layout === 'guardrails'
                    ? 'Parallel check · Zero leaked tokens'
                    : 'Deterministic Runner loop · 1 turn'}
                </div>
              </div>
            </div>
          )}

        {/* Execution Loop Stepper */}
        {slide.layout === 'loop' && slide.bullets && (
          <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-5">
            {slide.bullets.map((step) => (
              <div
                key={step.label}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-[#111622]"
              >
                <div className="font-display text-xs font-semibold text-teal-700 dark:text-teal-300">
                  {step.label}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {step.detail}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Handoffs Routing Visual */}
        {slide.layout === 'handoffs' && slide.bullets && (
          <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-[220px_auto_1fr] lg:items-center">
            <div className="rounded-xl border border-teal-600/40 bg-teal-500/[0.06] p-4 dark:border-teal-400/40 dark:bg-teal-400/[0.08]">
              <div className="font-mono text-[11px] text-teal-700 dark:text-teal-300">
                Entry Agent
              </div>
              <div className="mt-1 font-display text-base font-semibold text-slate-950 dark:text-white">
                Support Triage
              </div>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                Inspects intent and invokes specialist handoff tools
              </p>
            </div>

            <div className="flex justify-center text-slate-400 dark:text-slate-500">
              <ArrowRight className="h-5 w-5 rotate-90 lg:rotate-0" />
            </div>

            <div className="space-y-2.5">
              {slide.bullets.map((b) => (
                <div
                  key={b.label}
                  className="flex flex-col justify-between gap-1 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#111622]"
                >
                  <span className="font-display text-sm font-semibold text-slate-950 dark:text-white">
                    {b.label}
                  </span>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {b.detail}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Observability & CTA Slide */}
        {slide.layout === 'observability' && slide.bullets && (
          <div className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {slide.bullets.map((b) => (
                <div
                  key={b.label}
                  className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#111622]"
                >
                  <div className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-300">
                    {b.label}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {b.detail}
                  </p>
                </div>
              ))}
            </div>
            {slide.metrics && (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-950 px-5 py-3.5 text-white dark:border-slate-700 dark:bg-[#141B29]">
                <code className="font-mono text-xs sm:text-sm text-teal-300">
                  $ {slide.metrics[0].value}
                </code>
                <span className="font-mono text-xs text-slate-400">
                  {slide.metrics[1].value} · {slide.metrics[2].value}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Slide Footer */}
      <div className="relative z-10 flex items-center justify-between border-t border-slate-200 pt-3 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <span>OpenAI Agents SDK · Overview Deck</span>
        <span className="font-mono tabular-nums">
          {slide.number} / {String(PRESENTATION_SLIDES.length).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
};

export const PresentationStudio: React.FC<PresentationStudioProps> = ({
  theme,
  onBackToDocs,
}) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [slideElapsed, setSlideElapsed] = useState(0);
  const [speed, setSpeed] = useState<0.75 | 1 | 1.5>(1);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [showNotes, setShowNotes] = useState(true);
  const [showGrid, setShowGrid] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // WebM Export state
  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState('');
  const [exportProgress, setExportProgress] = useState(0);
  const [exportError, setExportError] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const currentSlide = PRESENTATION_SLIDES[slideIdx];

  const cumulativeStarts = useMemo(() => {
    const starts: number[] = [];
    let acc = 0;
    for (const s of PRESENTATION_SLIDES) {
      starts.push(acc);
      acc += s.durationSec;
    }
    return starts;
  }, []);

  const totalElapsed = cumulativeStarts[slideIdx] + slideElapsed;
  const totalProgressPct = Math.min(100, (totalElapsed / TOTAL_DURATION_SEC) * 100);

  const cancelSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  // Optional browser speech narration synced with slides while playing
  useEffect(() => {
    cancelSpeech();
    if (!isPlaying || !voiceEnabled) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const utterance = new SpeechSynthesisUtterance(currentSlide.narration);
    utterance.rate = speed;
    utterance.lang = 'en-US';
    window.speechSynthesis.speak(utterance);

    return () => {
      cancelSpeech();
    };
  }, [slideIdx, isPlaying, voiceEnabled, speed, currentSlide.narration, cancelSpeech]);

  // Smooth continuous video timer
  useEffect(() => {
    if (!isPlaying) return;
    let frameId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dtSec = ((now - lastTs) / 1000) * speed;
      lastTs = now;

      setSlideElapsed((prev) => {
        const next = prev + dtSec;
        if (next >= currentSlide.durationSec) {
          if (slideIdx < PRESENTATION_SLIDES.length - 1) {
            setSlideIdx((i) => i + 1);
            return 0;
          } else {
            setIsPlaying(false);
            return currentSlide.durationSec;
          }
        }
        return next;
      });

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [isPlaying, speed, slideIdx, currentSlide.durationSec]);

  const goToSlide = useCallback((idx: number) => {
    const clamped = Math.max(0, Math.min(PRESENTATION_SLIDES.length - 1, idx));
    setSlideIdx(clamped);
    setSlideElapsed(0);
  }, []);

  const togglePlay = useCallback(() => {
    if (
      !isPlaying &&
      slideIdx === PRESENTATION_SLIDES.length - 1 &&
      slideElapsed >= currentSlide.durationSec - 0.1
    ) {
      setSlideIdx(0);
      setSlideElapsed(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((p) => !p);
    }
  }, [isPlaying, slideIdx, slideElapsed, currentSlide.durationSec]);

  const toggleFullscreen = useCallback(async () => {
    if (!stageRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await stageRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial in restricted iframes
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Keyboard shortcuts for presentation control
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToSlide(slideIdx + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToSlide(slideIdx - 1);
      } else if (e.key === ' ') {
        e.preventDefault();
        togglePlay();
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [slideIdx, goToSlide, togglePlay, toggleFullscreen]);

  const handleSeekTimeline = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const targetSec = ratio * TOTAL_DURATION_SEC;

    for (let i = 0; i < PRESENTATION_SLIDES.length; i++) {
      const start = cumulativeStarts[i];
      const end = start + PRESENTATION_SLIDES[i].durationSec;
      if (targetSec <= end || i === PRESENTATION_SLIDES.length - 1) {
        setSlideIdx(i);
        setSlideElapsed(Math.max(0, targetSec - start));
        break;
      }
    }
  };

  const handleExportVideo = async () => {
    if (exporting) return;
    setExportError(null);
    setExporting(true);
    setExportProgress(0);
    setExportStatus('Preparing 1280x720 WebM canvas...');

    try {
      const blob = await exportPresentationToWebM({
        slides: PRESENTATION_SLIDES,
        theme,
        secondsPerSlide: 3.5,
        onProgress: (pct, text) => {
          setExportProgress(pct);
          setExportStatus(text);
        },
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'openai-agents-sdk-presentation.webm';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      setExportStatus('Video downloaded (.webm)');
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'Unable to export WebM video in this browser.'
      );
    } finally {
      setExporting(false);
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <section className="mx-auto w-full max-w-[1220px] px-4 py-8 sm:px-8 lg:py-10">
      {/* Screen-only Studio Header */}
      <div className="print:hidden flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-teal-700 dark:text-teal-400">
            <span>Slides & Video</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span className="font-mono text-slate-500 dark:text-slate-400 font-normal">
              {PRESENTATION_SLIDES.length} slides · {formatTime(TOTAL_DURATION_SEC)} runtime
            </span>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
            OpenAI Agents SDK Presentation
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            Step through the interactive deck, press Play for an automated video walkthrough, or export directly to a downloadable WebM video or printable PDF slides.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportVideo}
            disabled={exporting}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-teal-600 px-4 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-60 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-teal-500"
          >
            <Download className="h-4 w-4" />
            <span>{exporting ? `Rendering ${exportProgress}%` : 'Export Video (.webm)'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-950 dark:border-slate-800 dark:bg-[#0D1119] dark:text-slate-200 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-teal-500"
          >
            <Printer className="h-4 w-4" />
            <span>Save PDF Slides</span>
          </button>
        </div>
      </div>

      {/* Export progress or error feedback */}
      {(exporting || exportStatus || exportError) && (
        <div className="print:hidden mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs dark:border-slate-800 dark:bg-[#0D1119]">
          {exportError ? (
            <p className="font-medium text-rose-700 dark:text-rose-400">{exportError}</p>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-slate-700 dark:text-slate-300">
                <span className="inline-flex items-center gap-2 font-medium">
                  <Film className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                  {exportStatus}
                </span>
                <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {exportProgress}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full bg-teal-600 transition-all duration-150 dark:bg-teal-400"
                  style={{ width: `${exportProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Interactive 16:9 Stage + Video Controls */}
      <div
        ref={stageRef}
        className={`print:hidden mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0B0F17] ${
          isFullscreen ? 'flex flex-col justify-between p-4' : ''
        }`}
      >
        {/* 16:9 Slide Viewport */}
        <div className="relative aspect-16/9 min-h-[420px] w-full overflow-hidden sm:min-h-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide.id}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="h-full w-full"
            >
              <SlideVisualCanvas slide={currentSlide} />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Continuous Video Scrubber */}
        <div
          role="slider"
          tabIndex={0}
          aria-label="Presentation video timeline"
          aria-valuemin={0}
          aria-valuemax={TOTAL_DURATION_SEC}
          aria-valuenow={Math.round(totalElapsed)}
          onClick={handleSeekTimeline}
          className="group relative h-2.5 w-full cursor-pointer bg-slate-100 dark:bg-slate-900"
        >
          {/* Slide segment ticks */}
          {cumulativeStarts.slice(1).map((startSec, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="absolute top-0 bottom-0 z-10 w-px bg-white/80 dark:bg-slate-950/90"
              style={{ left: `${(startSec / TOTAL_DURATION_SEC) * 100}%` }}
            />
          ))}
          <div
            className="h-full bg-teal-600 dark:bg-teal-400"
            style={{ width: `${totalProgressPct}%` }}
          />
        </div>

        {/* Video & Deck Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-[#0F141D]">
          {/* Left: Play / Nav / Time */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause video playback' : 'Play video walkthrough'}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-950 px-3.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5 fill-current" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Play Video</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => goToSlide(slideIdx - 1)}
                disabled={slideIdx === 0}
                aria-label="Previous slide"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-800 dark:bg-[#090C12] dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => goToSlide(slideIdx + 1)}
                disabled={slideIdx === PRESENTATION_SLIDES.length - 1}
                aria-label="Next slide"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-800 dark:bg-[#090C12] dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  goToSlide(0);
                }}
                aria-label="Restart presentation"
                title="Restart from Slide 1"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            <span className="ml-1 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
              {formatTime(totalElapsed)} / {formatTime(TOTAL_DURATION_SEC)}
            </span>
          </div>

          {/* Right: Speed, Voiceover, Notes, Grid, Fullscreen */}
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="flex items-center rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-800 dark:bg-[#090C12]">
              {([0.75, 1, 1.5] as const).map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setSpeed(rate)}
                  className={`rounded-md px-2 py-1 font-mono text-[11px] font-medium transition-colors ${
                    speed === rate
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setVoiceEnabled((v) => !v)}
              aria-label={voiceEnabled ? 'Mute voiceover narration' : 'Enable voiceover narration'}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                voiceEnabled
                  ? 'border-teal-600 bg-teal-500/10 text-teal-800 dark:border-teal-400 dark:text-teal-300'
                  : 'border-slate-200 bg-white text-slate-600 hover:text-slate-950 dark:border-slate-800 dark:bg-[#090C12] dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {voiceEnabled ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">Voiceover</span>
            </button>

            <button
              type="button"
              onClick={() => setShowNotes((v) => !v)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                showNotes
                  ? 'border-slate-300 bg-slate-200/70 text-slate-950 dark:border-slate-700 dark:bg-slate-800 dark:text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:text-slate-950 dark:border-slate-800 dark:bg-[#090C12] dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Notes</span>
            </button>

            <button
              type="button"
              onClick={() => setShowGrid((v) => !v)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                showGrid
                  ? 'border-slate-300 bg-slate-200/70 text-slate-950 dark:border-slate-700 dark:bg-slate-800 dark:text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:text-slate-950 dark:border-slate-800 dark:bg-[#090C12] dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Grid2x2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">All Slides</span>
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-950 dark:border-slate-800 dark:bg-[#090C12] dark:text-slate-400 dark:hover:text-white transition-colors"
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Speaker Notes Panel */}
      {showNotes && (
        <div className="print:hidden mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 dark:border-slate-800 dark:bg-[#0D1119]">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Speaker Notes · Slide {currentSlide.number}</span>
            <span className="font-mono tabular-nums">
              {currentSlide.durationSec}s segment · Use ← → arrows or Space
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {currentSlide.narration}
          </p>
        </div>
      )}

      {/* Slide Filmstrip / Overview Grid */}
      <div className="print:hidden mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-200">
            Slide Deck Outline
          </h3>
          <button
            type="button"
            onClick={onBackToDocs}
            className="text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
          >
            Back to Documentation
          </button>
        </div>

        <div
          className={`grid gap-3 ${
            showGrid
              ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
              : 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-8'
          }`}
        >
          {PRESENTATION_SLIDES.map((s, idx) => {
            const active = idx === slideIdx;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => goToSlide(idx)}
                className={`flex flex-col justify-between rounded-xl border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-teal-500 ${
                  active
                    ? 'border-teal-600 bg-teal-500/[0.07] dark:border-teal-400 dark:bg-teal-400/[0.10]'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#0D1119] dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-1 font-mono text-[11px] tabular-nums">
                  <span
                    className={
                      active
                        ? 'font-semibold text-teal-700 dark:text-teal-300'
                        : 'text-slate-400 dark:text-slate-500'
                    }
                  >
                    {s.number}
                  </span>
                  <span className="text-slate-400 dark:text-slate-500">
                    {s.durationSec}s
                  </span>
                </div>
                <div className="mt-2 line-clamp-2 text-xs font-medium text-slate-900 dark:text-slate-100">
                  {s.kicker}
                </div>
                {showGrid && (
                  <p className="mt-1 line-clamp-2 text-[11px] text-slate-500 dark:text-slate-400">
                    {s.title}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Print-only Full Slide Deck for Clean PDF Export */}
      <div className="hidden print:block space-y-6">
        {PRESENTATION_SLIDES.map((slide) => (
          <div
            key={`print-${slide.id}`}
            className="print-slide aspect-16/9 w-full overflow-hidden rounded-lg border border-slate-300"
          >
            <SlideVisualCanvas slide={slide} />
          </div>
        ))}
      </div>
    </section>
  );
};
