import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Hash, Play, RotateCcw, Terminal, Activity } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CodeBlockData, SandboxScenario } from '../types/docs';
import { SyntaxHighlighter } from './SyntaxHighlighter';

interface InteractiveCodeBlockProps {
  data: CodeBlockData;
}

export const InteractiveCodeBlock: React.FC<InteractiveCodeBlockProps> = ({ data }) => {
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [showLineNumbers, setShowLineNumbers] = useState(
    data.tabs[0]?.language !== 'bash'
  );

  // Interactive sandbox state
  const scenarios = data.sandbox?.scenarios ?? [];
  const [selectedScenarioIdx, setSelectedScenarioIdx] = useState(0);
  const [customPrompt, setCustomPrompt] = useState(scenarios[0]?.input ?? '');
  const [isRunning, setIsRunning] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const [sandboxView, setSandboxView] = useState<'output' | 'trace'>('output');
  const [streamedText, setStreamedText] = useState('');
  const timersRef = useRef<number[]>([]);

  const activeTab = data.tabs[activeTabIdx] ?? data.tabs[0];
  const activeScenario: SandboxScenario | undefined = scenarios[selectedScenarioIdx];

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const handleSelectScenario = (idx: number) => {
    clearTimers();
    setSelectedScenarioIdx(idx);
    setCustomPrompt(scenarios[idx]?.input ?? '');
    setIsRunning(false);
    setHasRun(false);
    setStreamedText('');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeTab.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleRunSandbox = () => {
    if (!activeScenario) return;
    clearTimers();
    setIsRunning(true);
    setHasRun(true);
    setStreamedText('');

    const isCustomEdited =
      data.sandbox?.editableInput &&
      customPrompt.trim().length > 0 &&
      customPrompt.trim() !== activeScenario.input.trim();

    const finalOutputText = isCustomEdited
      ? `Executed ${activeScenario.finalAgent} with prompt:\n"${customPrompt.trim()}"\n\n${activeScenario.output}`
      : activeScenario.output;

    if (activeScenario.streamedChunks && !isCustomEdited) {
      let acc = '';
      activeScenario.streamedChunks.forEach((chunk, index) => {
        const id = window.setTimeout(() => {
          acc += chunk;
          setStreamedText(acc);
          if (index === activeScenario.streamedChunks!.length - 1) {
            setIsRunning(false);
          }
        }, 70 * (index + 1));
        timersRef.current.push(id);
      });
    } else {
      const id = window.setTimeout(() => {
        setStreamedText(finalOutputText);
        setIsRunning(false);
      }, 360);
      timersRef.current.push(id);
    }
  };

  const handleResetSandbox = () => {
    clearTimers();
    setIsRunning(false);
    setHasRun(false);
    setStreamedText('');
  };

  const totalDuration = activeScenario?.durationMs || 1;

  const spanBarColor = (kind: string, status?: string) => {
    if (status === 'tripped') return 'bg-rose-600 dark:bg-rose-500';
    switch (kind) {
      case 'guardrail':
        return 'bg-amber-600 dark:bg-amber-400';
      case 'tool':
        return 'bg-sky-600 dark:bg-sky-400';
      case 'handoff':
        return 'bg-indigo-600 dark:bg-indigo-400';
      case 'llm':
        return 'bg-teal-600 dark:bg-teal-400';
      default:
        return 'bg-slate-700 dark:bg-slate-300';
    }
  };

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-slate-200 bg-[#F8FAFC] dark:border-slate-800 dark:bg-[#0D1119]">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white/80 px-4 py-2.5 dark:border-slate-800 dark:bg-[#111622]">
        <div className="flex items-center gap-1 overflow-x-auto">
          {data.tabs.length > 1 ? (
            <div className="flex items-center gap-1" role="tablist">
              {data.tabs.map((tab, idx) => {
                const isActive = idx === activeTabIdx;
                return (
                  <button
                    key={tab.label}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTabIdx(idx)}
                    className={`relative rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-teal-500 ${
                      isActive
                        ? 'bg-slate-100 text-slate-950 dark:bg-slate-800 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
              {activeTab.filename ?? data.title ?? activeTab.language}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {activeTab.language === 'python' && (
            <button
              type="button"
              onClick={() => setShowLineNumbers((v) => !v)}
              title="Toggle line numbers"
              aria-label="Toggle line numbers"
              className={`inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-teal-500 ${
                showLineNumbers
                  ? 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  : 'text-slate-400 hover:bg-slate-100 dark:text-slate-500 dark:hover:bg-slate-800'
              }`}
            >
              <Hash className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-teal-500"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                <span className="text-teal-700 dark:text-teal-300">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>

          {activeScenario && (
            <button
              type="button"
              onClick={handleRunSandbox}
              disabled={isRunning}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-teal-600 px-3 text-xs font-medium text-white hover:bg-teal-700 disabled:opacity-60 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-teal-500"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{isRunning ? 'Running...' : 'Run Example'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Code Viewport */}
      <SyntaxHighlighter
        code={activeTab.code}
        language={activeTab.language}
        showLineNumbers={showLineNumbers}
        highlightLines={activeTab.highlightLines}
      />

      {/* Interactive Runner Sandbox */}
      {activeScenario && (
        <div className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0B0F17]">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-100 dark:border-slate-800/80">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Interactive Runner
              </span>
              {scenarios.length > 1 && (
                <>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                    /
                  </span>
                  <div className="flex flex-wrap items-center gap-1">
                    {scenarios.map((sc, idx) => (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => handleSelectScenario(idx)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          idx === selectedScenarioIdx
                            ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950'
                            : 'bg-slate-100 text-slate-600 hover:text-slate-900 dark:bg-slate-800/80 dark:text-slate-400 dark:hover:text-slate-200'
                        }`}
                      >
                        {sc.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {hasRun && (
              <div className="flex items-center gap-1.5">
                <div className="flex items-center rounded-md bg-slate-100 p-0.5 dark:bg-slate-800/80">
                  <button
                    type="button"
                    onClick={() => setSandboxView('output')}
                    className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      sandboxView === 'output'
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    <Terminal className="h-3 w-3" />
                    Output
                  </button>
                  <button
                    type="button"
                    onClick={() => setSandboxView('trace')}
                    className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      sandboxView === 'trace'
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    <Activity className="h-3 w-3" />
                    Trace Spans
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleResetSandbox}
                  aria-label="Reset runner output"
                  title="Reset output"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Prompt bar */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 px-4 py-2.5 bg-slate-50/70 dark:bg-[#0E131D]/70">
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 shrink-0">
              input:
            </span>
            {data.sandbox?.editableInput ? (
              <input
                type="text"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleRunSandbox();
                }}
                aria-label="Agent prompt input"
                className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs text-slate-800 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-[#090C12] dark:text-slate-200"
              />
            ) : (
              <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
                &quot;{activeScenario.input}&quot;
              </span>
            )}
          </div>

          {/* Execution Result */}
          <AnimatePresence initial={false}>
            {hasRun && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="border-t border-slate-100 px-4 py-4 dark:border-slate-800/80"
              >
                {sandboxView === 'output' ? (
                  <div className="space-y-3">
                    <div
                      className={`rounded-lg border p-3.5 font-mono text-[13px] leading-relaxed whitespace-pre-wrap ${
                        activeScenario.status === 'tripwire'
                          ? 'border-rose-200 bg-rose-50/60 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200'
                          : 'border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-[#090C12] dark:text-slate-200'
                      }`}
                    >
                      {isRunning && !streamedText ? (
                        <span className="text-slate-500 dark:text-slate-400">
                          Executing Runner loop...
                        </span>
                      ) : (
                        streamedText
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      <span>
                        Agent:{' '}
                        <strong className="font-medium text-slate-800 dark:text-slate-200">
                          {activeScenario.finalAgent}
                        </strong>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Status:{' '}
                        <strong
                          className={`font-medium ${
                            activeScenario.status === 'tripwire'
                              ? 'text-rose-700 dark:text-rose-400'
                              : 'text-teal-700 dark:text-teal-400'
                          }`}
                        >
                          {activeScenario.status === 'tripwire' ? 'Tripwire Raised' : 'Completed'}
                        </strong>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{activeScenario.durationMs} ms</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {activeScenario.tokens.input} in / {activeScenario.tokens.output} out tokens
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {activeScenario.spans.map((span) => {
                      const leftPct = Math.min(92, (span.startMs / totalDuration) * 100);
                      const widthPct = Math.max(
                        6,
                        Math.min(100 - leftPct, (span.durationMs / totalDuration) * 100)
                      );
                      return (
                        <div key={span.id} className="space-y-1">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-mono font-medium text-slate-800 dark:text-slate-200 truncate">
                              {span.name}
                            </span>
                            <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                              {span.durationMs} ms
                            </span>
                          </div>
                          <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                            <div
                              className={`absolute top-0 bottom-0 rounded-full ${spanBarColor(
                                span.kind,
                                span.status
                              )}`}
                              style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                            />
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {span.detail}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
