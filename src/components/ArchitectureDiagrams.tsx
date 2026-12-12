import React, { useState } from 'react';
import { ArrowRight, GitBranch, ShieldCheck, Wrench, Cpu, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

const LOOP_STEPS = [
  {
    id: 'input',
    title: '01. Input & Guardrails',
    short: 'Guardrails',
    icon: ShieldCheck,
    summary:
      'Runner.run() receives the user message and kicks off input guardrails concurrently with the first model turn. If a tripwire triggers, execution cancels immediately.',
    codeHint: 'InputGuardrail(guardrail_function=homework_guardrail)',
  },
  {
    id: 'llm',
    title: '02. Model Generation',
    short: 'LLM Turn',
    icon: Cpu,
    summary:
      'The active Agent calls the configured OpenAI Responses API or LiteLLM model with its system instructions, tool schemas, and handoff definitions.',
    codeHint: 'model="gpt-4.1" · ModelSettings(tool_choice="auto")',
  },
  {
    id: 'tools',
    title: '03. Tool Execution',
    short: 'Tools',
    icon: Wrench,
    summary:
      'If the model requests one or more tool calls, the SDK validates arguments against Pydantic schemas, runs Python or MCP tools in parallel, and appends tool outputs back into the loop.',
    codeHint: '@function_tool async def get_weather(city: str)',
  },
  {
    id: 'handoff',
    title: '04. Agent Handoff',
    short: 'Handoff',
    icon: GitBranch,
    summary:
      'If a transfer_to_<agent> call is selected, the runner swaps the active Agent, optionally applies an input_filter to trim history, and resumes the loop on the specialist.',
    codeHint: 'handoff(agent=billing_specialist, input_filter=...)',
  },
  {
    id: 'output',
    title: '05. Final Output & Trace',
    short: 'Output',
    icon: CheckCircle2,
    summary:
      'When the model returns a final text or structured output_type payload without pending tool calls, output guardrails verify the answer and the complete trace flushes.',
    codeHint: 'result.final_output_as(CalendarEvent)',
  },
];

export const AgentLoopDiagram: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = LOOP_STEPS[activeIdx];

  return (
    <div className="my-6 rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#0D1119]">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
            Runner Execution Loop
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Select any stage to inspect how openai-agents advances a turn
          </p>
        </div>
        <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
          Stage {activeIdx + 1} of {LOOP_STEPS.length}
        </span>
      </div>

      {/* Horizontal Node Flow */}
      <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-5">
        {LOOP_STEPS.map((step, idx) => {
          const Icon = step.icon;
          const active = idx === activeIdx;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`group relative flex items-center gap-2.5 rounded-lg border px-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-teal-500 ${
                active
                  ? 'border-teal-600 bg-white text-slate-950 dark:border-teal-400 dark:bg-[#131A27] dark:text-white'
                  : 'border-slate-200 bg-white/60 text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:bg-[#0A0E16] dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-slate-200'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  active
                    ? 'text-teal-600 dark:text-teal-400'
                    : 'text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300'
                }`}
              />
              <span className="text-xs font-medium whitespace-nowrap truncate">
                {step.short}
              </span>
            </button>
          );
        })}
      </div>

      {/* Detail Panel */}
      <motion.div
        key={current.id}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="mt-4 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#090C12]"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h5 className="text-sm font-semibold text-slate-900 dark:text-white">
            {current.title}
          </h5>
          <code className="text-xs text-teal-700 dark:text-teal-300 bg-teal-500/[0.08] px-2 py-1 rounded">
            {current.codeHint}
          </code>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {current.summary}
        </p>
      </motion.div>
    </div>
  );
};

const HANDOFF_ROUTES = [
  {
    id: 'billing',
    label: 'Invoice Dispute',
    query: 'We were charged twice on invoice #INV-8821 for November.',
    target: 'Billing Specialist',
    toolCall: 'transfer_to_billing_specialist(priority="high", reason="duplicate_charge")',
    filterApplied: 'remove_all_tools -> 2 user/assistant turns preserved',
    reply:
      'I confirmed the duplicate charge on #INV-8821 and issued a full refund of $49.00 to your card ending in 4242.',
  },
  {
    id: 'tech',
    label: 'SDK Exception',
    query: 'Why does Runner.run_sync raise RuntimeError inside FastAPI?',
    target: 'Engineering Specialist',
    toolCall: 'transfer_to_engineering_specialist(topic="asyncio_event_loop")',
    filterApplied: 'full_history -> trace linked to parent span',
    reply:
      'FastAPI already owns an active asyncio loop. Call await Runner.run(...) inside async endpoints instead of Runner.run_sync().',
  },
  {
    id: 'i18n',
    label: 'Spanish Request',
    query: 'Hola, necesito actualizar la dirección fiscal de mi cuenta.',
    target: 'Spanish Support Agent',
    toolCall: 'transfer_to_spanish_support_agent(locale="es")',
    filterApplied: 'remove_all_tools -> clean localized handoff',
    reply:
      'Con gusto te ayudo. Puedes actualizar tu dirección fiscal en Configuración -> Facturación -> Datos Fiscales.',
  },
];

export const HandoffFlowDiagram: React.FC = () => {
  const [selectedId, setSelectedId] = useState(HANDOFF_ROUTES[0].id);
  const route = HANDOFF_ROUTES.find((r) => r.id === selectedId) ?? HANDOFF_ROUTES[0];

  return (
    <div className="my-6 rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#0D1119]">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
            Handoff Routing Explorer
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Select an incoming request to trace how Support Triage delegates ownership
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          {HANDOFF_ROUTES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                item.id === selectedId
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950'
                  : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900 dark:bg-[#111622] dark:border-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <motion.div
        key={route.id}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_1fr] md:items-center"
      >
        <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#090C12]">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Entry Agent · Support Triage
          </div>
          <p className="mt-2 text-sm text-slate-900 dark:text-slate-100">
            &quot;{route.query}&quot;
          </p>
          <div className="mt-3 border-t border-slate-100 pt-2.5 font-mono text-[11px] text-teal-700 dark:text-teal-300 break-all dark:border-slate-800">
            {route.toolCall}
          </div>
        </div>

        <div className="flex items-center justify-center py-1 text-slate-400 dark:text-slate-500">
          <ArrowRight className="h-5 w-5 rotate-90 md:rotate-0" />
        </div>

        <div className="rounded-lg border border-teal-600/40 bg-white p-4 dark:border-teal-400/40 dark:bg-[#090C12]">
          <div className="text-xs font-medium text-teal-700 dark:text-teal-300">
            Active Owner · {route.target}
          </div>
          <p className="mt-2 text-sm text-slate-900 dark:text-slate-100">{route.reply}</p>
          <div className="mt-3 border-t border-slate-100 pt-2.5 font-mono text-[11px] text-slate-500 dark:text-slate-400 dark:border-slate-800">
            input_filter: {route.filterApplied}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const WATERFALL_SPANS = [
  {
    id: 'w-root',
    label: 'trace("Support Resolution")',
    kind: 'Trace',
    startMs: 0,
    durationMs: 920,
    tokens: '284 total tokens',
    detail: 'trace_id: trace_8f9c2a1e4b · group_id: thread_4409 · 0 errors',
    color: 'bg-slate-800 dark:bg-slate-200',
  },
  {
    id: 'w-guard',
    label: 'InputGuardrail · pii_and_policy',
    kind: 'Guardrail',
    startMs: 12,
    durationMs: 164,
    tokens: '42 in / 11 out',
    detail: 'Executed concurrently with Turn 1. tripwire_triggered=False',
    color: 'bg-amber-600 dark:bg-amber-400',
  },
  {
    id: 'w-llm1',
    label: 'Response API · Triage Agent (gpt-4.1-mini)',
    kind: 'Generation',
    startMs: 16,
    durationMs: 268,
    tokens: '98 in / 26 out',
    detail: 'Selected tool call: transfer_to_order_specialist',
    color: 'bg-teal-600 dark:bg-teal-400',
  },
  {
    id: 'w-handoff',
    label: 'Handoff · Support Triage -> Order Specialist',
    kind: 'Handoff',
    startMs: 284,
    durationMs: 14,
    tokens: '—',
    detail: 'Applied handoff_filters.remove_all_tools · invoked on_handoff hook',
    color: 'bg-indigo-600 dark:bg-indigo-400',
  },
  {
    id: 'w-tool',
    label: 'FunctionTool · lookup_order_status',
    kind: 'Tool',
    startMs: 492,
    durationMs: 86,
    tokens: '—',
    detail: 'args={"order_id": "ORD-9041"} -> status="Delivered 14:22 UTC"',
    color: 'bg-sky-600 dark:bg-sky-400',
  },
  {
    id: 'w-llm2',
    label: 'Response API · Order Specialist (gpt-4.1)',
    kind: 'Generation',
    startMs: 578,
    durationMs: 342,
    tokens: '144 in / 48 out',
    detail: 'Final verified answer emitted and stored in SQLiteSession',
    color: 'bg-teal-600 dark:bg-teal-400',
  },
];

export const TracingWaterfallDiagram: React.FC = () => {
  const [selectedSpanId, setSelectedSpanId] = useState(WATERFALL_SPANS[2].id);
  const selected = WATERFALL_SPANS.find((s) => s.id === selectedSpanId) ?? WATERFALL_SPANS[0];
  const total = 920;

  return (
    <div className="my-6 rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#0D1119]">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
            Trace Waterfall Inspector
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Click any span row to inspect latency, token usage, and metadata
          </p>
        </div>
        <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
          Total wall time · 920 ms
        </span>
      </div>

      <div className="mt-4 space-y-1.5">
        {WATERFALL_SPANS.map((span) => {
          const isSelected = span.id === selectedSpanId;
          const leftPct = (span.startMs / total) * 100;
          const widthPct = Math.max(3, (span.durationMs / total) * 100);
          return (
            <button
              key={span.id}
              type="button"
              onClick={() => setSelectedSpanId(span.id)}
              className={`grid w-full grid-cols-1 gap-2 rounded-lg border px-3 py-2.5 text-left transition-colors sm:grid-cols-[240px_1fr_68px] sm:items-center ${
                isSelected
                  ? 'border-teal-600 bg-white dark:border-teal-400 dark:bg-[#131A27]'
                  : 'border-transparent hover:bg-white/70 dark:hover:bg-[#111622]'
              }`}
            >
              <span className="font-mono text-xs text-slate-800 dark:text-slate-200 truncate">
                {span.label}
              </span>
              <div className="relative h-2.5 w-full rounded-full bg-slate-200/80 dark:bg-slate-800">
                <div
                  className={`absolute top-0 bottom-0 rounded-full ${span.color}`}
                  style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                />
              </div>
              <span className="font-mono text-xs tabular-nums text-right text-slate-500 dark:text-slate-400">
                {span.durationMs} ms
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#090C12]">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-mono font-semibold text-slate-900 dark:text-white">
            {selected.label}
          </span>
          <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {selected.kind} · +{selected.startMs}ms offset · {selected.durationMs}ms · {selected.tokens}
          </span>
        </div>
        <p className="mt-2 font-mono text-xs text-slate-600 dark:text-slate-400">
          {selected.detail}
        </p>
      </div>
    </div>
  );
};
