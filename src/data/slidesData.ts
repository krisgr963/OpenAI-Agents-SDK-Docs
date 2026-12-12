export type SlideLayout =
  | 'hero'
  | 'pillars'
  | 'code-split'
  | 'loop'
  | 'tools-grid'
  | 'handoffs'
  | 'guardrails'
  | 'observability';

export interface SlideItem {
  id: string;
  number: string;
  kicker: string;
  title: string;
  subtitle: string;
  layout: SlideLayout;
  durationSec: number;
  narration: string;
  bullets?: { label: string; detail: string }[];
  code?: {
    filename: string;
    lines: string[];
    output?: string;
  };
  metrics?: { value: string; label: string }[];
}

export const PRESENTATION_SLIDES: SlideItem[] = [
  {
    id: 'slide-intro',
    number: '01',
    kicker: 'OpenAI Agents SDK · Python',
    title: 'Production Multi-Agent Workflows Without Framework Bloat',
    subtitle:
      'A lightweight, Python-first SDK built around four composable primitives: Agents, Handoffs, Guardrails, and Built-in Tracing.',
    layout: 'hero',
    durationSec: 6,
    narration:
      'Welcome to the OpenAI Agents SDK for Python. It is a lightweight, production-ready framework for orchestrating multi-agent workflows with standard Python control flow and built-in observability.',
    metrics: [
      { value: 'Python 3.9+', label: 'Native async/await & Pydantic' },
      { value: '4 Primitives', label: 'Agents, Handoffs, Tools, Guardrails' },
      { value: '100+ Models', label: 'OpenAI APIs & LiteLLM adapters' },
    ],
  },
  {
    id: 'slide-principles',
    number: '02',
    kicker: 'Design Philosophy',
    title: 'Why Teams Choose Python-First Orchestration',
    subtitle:
      'Write normal Python functions, loops, and asyncio.gather calls instead of fighting rigid graph DSLs.',
    layout: 'pillars',
    durationSec: 6,
    narration:
      'Rather than forcing you into a proprietary graph language, the SDK lets you orchestrate agents with plain Python coroutines, strict Pydantic schemas, and automatic end-to-end traces.',
    bullets: [
      {
        label: 'Zero Graph DSL Overhead',
        detail: 'Compose branching, retries, and parallel fan-out using standard Python control flow.',
      },
      {
        label: 'Automatic Tool Schemas',
        detail: 'Decorate typed Python functions with @function_tool for strict JSON Schema validation.',
      },
      {
        label: 'Built-In Tracing',
        detail: 'Every LLM turn, tool invocation, handoff, and guardrail check is captured out of the box.',
      },
      {
        label: 'Provider Agnostic',
        detail: 'Default to OpenAI Responses API or plug in Anthropic, Gemini, and local models via LiteLLM.',
      },
    ],
  },
  {
    id: 'slide-quickstart',
    number: '03',
    kicker: 'Quickstart',
    title: 'From Installation to First Agent in Ten Lines',
    subtitle:
      'Install openai-agents, define an Agent with instructions, and execute it through Runner.run or Runner.run_sync.',
    layout: 'code-split',
    durationSec: 7,
    narration:
      'Getting started takes ten lines of Python. Install openai-agents, instantiate an Agent with a name and instructions, and call Runner.run_sync to execute the agent loop.',
    code: {
      filename: 'hello_world.py',
      lines: [
        'from agents import Agent, Runner',
        '',
        'agent = Agent(',
        '    name="Assistant",',
        '    instructions="Explain concepts concisely.",',
        ')',
        '',
        'result = Runner.run_sync(',
        '    agent,',
        '    "Write a haiku about recursion.",',
        ')',
        'print(result.final_output)',
      ],
      output:
        'Code within the code,\nFunctions calling themselves home,\nBase case brings the calm.\n\n[Completed · 412 ms · 55 tokens]',
    },
  },
  {
    id: 'slide-loop',
    number: '04',
    kicker: 'Execution Architecture',
    title: 'Inside the Deterministic Runner Loop',
    subtitle:
      'Runner automatically drives model calls, validates tool invocations, executes handoffs, and enforces guardrails until completion.',
    layout: 'loop',
    durationSec: 7,
    narration:
      'When Runner executes an agent, it runs input guardrails concurrently with the first model turn, dispatches any requested tools or agent handoffs, and loops until a verified final output is produced.',
    bullets: [
      { label: '01. Input & Guardrails', detail: 'Concurrent safety checks launch alongside Turn 1' },
      { label: '02. Model Generation', detail: 'Responses API emits text, tool calls, or transfers' },
      { label: '03. Parallel Tools', detail: 'Pydantic-validated Python & MCP tools run async' },
      { label: '04. Agent Handoff', detail: 'Swaps active owner while preserving trace lineage' },
      { label: '05. Final Output', detail: 'Output guardrails verify response & flush trace' },
    ],
  },
  {
    id: 'slide-tools',
    number: '05',
    kicker: 'Capabilities & MCP',
    title: 'Python Functions, Hosted Tools & Native MCP',
    subtitle:
      'Equip agents with local business logic, hosted OpenAI search, sub-agents as tools, or external Model Context Protocol servers.',
    layout: 'tools-grid',
    durationSec: 7,
    narration:
      'Tools give agents real capabilities. Use @function_tool for Python functions, attach hosted Web Search or File Search, wrap specialist agents with as_tool, or mount stdio and HTTP MCP servers.',
    bullets: [
      {
        label: '@function_tool',
        detail: 'Auto-generates strict JSON schemas from Python type hints and docstrings.',
      },
      {
        label: 'Hosted OpenAI Tools',
        detail: 'Drop in WebSearchTool, FileSearchTool, and CodeInterpreterTool natively.',
      },
      {
        label: 'agent.as_tool()',
        detail: 'Let an orchestrator call specialist sub-agents while keeping a single user voice.',
      },
      {
        label: 'MCP Servers',
        detail: 'Connect MCPServerStdio and MCPServerStreamableHttp with tool list caching.',
      },
    ],
  },
  {
    id: 'slide-handoffs',
    number: '06',
    kicker: 'Multi-Agent Delegation',
    title: 'Seamless Specialist Routing With Handoffs',
    subtitle:
      'Transfer full conversation control from a triage router to domain specialists with typed arguments and history filters.',
    layout: 'handoffs',
    durationSec: 7,
    narration:
      'Handoffs allow a lightweight triage agent to transfer conversation ownership to billing, engineering, or language specialists, with optional callbacks and input filters to keep context focused.',
    bullets: [
      {
        label: 'Billing Specialist',
        detail: 'transfer_to_billing_specialist · resolves invoices & refunds',
      },
      {
        label: 'Math & History Tutors',
        detail: 'transfer_to_math_tutor · step-by-step domain guidance',
      },
      {
        label: 'History Pruning',
        detail: 'handoff_filters.remove_all_tools trims noisy intermediate calls',
      },
    ],
  },
  {
    id: 'slide-guardrails',
    number: '07',
    kicker: 'Safety & Policy Enforcement',
    title: 'Parallel Guardrails With Fast Tripwire Halts',
    subtitle:
      'Catch prompt injections, off-topic queries, or PII leakage before expensive downstream reasoning or tool side effects occur.',
    layout: 'guardrails',
    durationSec: 7,
    narration:
      'Input and output guardrails validate every interaction. When a tripwire triggers, the SDK raises an exception immediately and halts the agent run, protecting latency, cost, and user data.',
    code: {
      filename: 'pii_guardrail.py',
      lines: [
        '@output_guardrail',
        'async def block_ssn_leakage(ctx, agent, output):',
        '    has_ssn = bool(re.search(r"\\d{3}-\\d{2}-\\d{4}", output.response))',
        '    return GuardrailFunctionOutput(',
        '        output_info={"ssn_detected": has_ssn},',
        '        tripwire_triggered=has_ssn,',
        '    )',
      ],
      output: 'OutputGuardrailTripwireTriggered: Blocked before delivery (19 ms)',
    },
  },
  {
    id: 'slide-observability',
    number: '08',
    kicker: 'Streaming, Sessions & Tracing',
    title: 'Ship Reliable Agents With Full Visibility',
    subtitle:
      'Stream token deltas in real time, persist conversations in SQLiteSession, and inspect every span across your workflow.',
    layout: 'observability',
    durationSec: 7,
    narration:
      'Finally, combine Runner.run_streamed for low-latency UI updates, SQLiteSession for persistent multi-turn memory, and built-in trace waterfalls to debug and evaluate every production run. Install openai-agents to get started.',
    bullets: [
      { label: 'Runner.run_streamed()', detail: 'Yields live ResponseTextDeltaEvent & tool status frames' },
      { label: 'SQLiteSession / SQLAlchemy', detail: 'Automatic persistent history across conversation turns' },
      { label: 'with trace("Workflow"):', detail: 'Unified latency waterfall for generations, tools & handoffs' },
    ],
    metrics: [
      { value: 'pip install openai-agents', label: 'Install command' },
      { value: '118 ms TTFT', label: 'Streamed first token' },
      { value: '100% Traced', label: 'Spans & token accounting' },
    ],
  },
];

export const TOTAL_DURATION_SEC = PRESENTATION_SLIDES.reduce(
  (sum, s) => sum + s.durationSec,
  0
);
