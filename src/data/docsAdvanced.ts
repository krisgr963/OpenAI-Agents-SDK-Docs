import { ApiSymbol, DocPage } from '../types/docs';

export const ADVANCED_DOC_PAGES: DocPage[] = [
  {
    slug: 'streaming',
    title: 'Streaming',
    kicker: 'Advanced Guides',
    description:
      'Deliver responsive, low-latency user interfaces by consuming incremental text deltas, tool call notifications, and agent handoff events via Runner.run_streamed().',
    readTime: '4 min read',
    topNav: 'guides',
    githubPath: 'docs/streaming.md',
    sections: [
      {
        id: 'streaming-events',
        title: 'Consuming Stream Events',
        level: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'Runner.run_streamed() returns a RunResultStreaming handle immediately without awaiting completion. Iterate asynchronously over result.stream_events() to process raw OpenAI token deltas or high-level semantic run items.',
          },
          {
            type: 'code',
            code: {
              id: 'streaming-deltas',
              title: 'stream_tokens.py',
              tabs: [
                {
                  label: 'Raw Text Deltas',
                  language: 'python',
                  filename: 'stream_tokens.py',
                  code: `import asyncio
from openai.types.responses import ResponseTextDeltaEvent
from agents import Agent, Runner

async def main() -> None:
    agent = Agent(
        name="Release Writer",
        instructions="Draft crisp release notes in plain markdown.",
    )

    result = Runner.run_streamed(agent, "Write 3 bullet release notes for v0.4.")
    async for event in result.stream_events():
        if event.type == "raw_response_event" and isinstance(
            event.data, ResponseTextDeltaEvent
        ):
            print(event.data.delta, end="", flush=True)

asyncio.run(main())`,
                  highlightLines: [11, 12, 16],
                },
                {
                  label: 'Semantic Run Items',
                  language: 'python',
                  filename: 'stream_items.py',
                  code: `async for event in result.stream_events():
    if event.type == "agent_updated_stream_event":
        print(f"\\n[Agent switched -> {event.new_agent.name}]")
    elif event.type == "run_item_stream_event":
        if event.item.type == "tool_call_item":
            print("-> Invoking tool...")
        elif event.item.type == "tool_call_output_item":
            print(f"<- Tool output: {event.item.output}")
        elif event.item.type == "message_output_item":
            print(event.item.raw_item)`,
                  highlightLines: [2, 4, 5],
                },
              ],
              sandbox: {
                editableInput: false,
                scenarios: [
                  {
                    id: 'stream-release',
                    label: 'Stream release notes',
                    input: 'Write 3 bullet release notes for v0.4.',
                    streamedChunks: [
                      '- Added ',
                      'native MCP ',
                      'Streamable HTTP ',
                      'transport with ',
                      'server-wide tool guardrails.\n',
                      '- Introduced ',
                      'SQLiteSession ',
                      'for zero-config ',
                      'persistent multi-turn ',
                      'conversations.\n',
                      '- Improved ',
                      'streaming latency ',
                      'by 22% across ',
                      'multi-agent handoffs.',
                    ],
                    output:
                      '- Added native MCP Streamable HTTP transport with server-wide tool guardrails.\n- Introduced SQLiteSession for zero-config persistent multi-turn conversations.\n- Improved streaming latency by 22% across multi-agent handoffs.',
                    finalAgent: 'Release Writer',
                    tokens: { input: 41, output: 43 },
                    durationMs: 690,
                    status: 'completed',
                    spans: [
                      {
                        id: 'st1',
                        name: 'Runner.run_streamed',
                        kind: 'agent',
                        startMs: 0,
                        durationMs: 690,
                        detail: '14 ResponseTextDeltaEvent frames yielded',
                      },
                      {
                        id: 'st2',
                        name: 'Response API · Stream',
                        kind: 'llm',
                        startMs: 12,
                        durationMs: 668,
                        detail: 'TTFT 118ms · 43 tokens streamed',
                      },
                    ],
                  },
                ],
              },
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'context-sessions',
    title: 'Context & Sessions',
    kicker: 'Advanced Guides',
    description:
      'Inject typed local dependencies into tools and hooks via RunContextWrapper, and persist conversation memory across turns automatically with Sessions.',
    readTime: '5 min read',
    topNav: 'guides',
    githubPath: 'docs/context.md',
    sections: [
      {
        id: 'local-context',
        title: 'Local Dependency Context',
        level: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'Local context is never sent to the LLM. It is a typed Python object (dataclass, Pydantic model, or database client) passed into Runner.run(context=...) and accessed by tools, lifecycle hooks, and dynamic instructions via RunContextWrapper[T].',
          },
          {
            type: 'code',
            code: {
              id: 'context-di',
              tabs: [
                {
                  label: 'RunContextWrapper',
                  language: 'python',
                  filename: 'context_di.py',
                  code: `from dataclasses import dataclass
from agents import Agent, RunContextWrapper, Runner, function_tool

@dataclass
class WorkspaceContext:
    user_id: str
    org_name: str

@function_tool
async def fetch_billing_balance(ctx: RunContextWrapper[WorkspaceContext]) -> str:
    """Look up current workspace credit balance."""
    return f"{ctx.context.org_name} (user {ctx.context.user_id}): $142.50 remaining."

agent = Agent[WorkspaceContext](
    name="Billing Helper",
    instructions="Use fetch_billing_balance to answer account balance questions.",
    tools=[fetch_billing_balance],
)

ctx = WorkspaceContext(user_id="usr_91f", org_name="Northwind Labs")
result = await Runner.run(agent, "What is our remaining credit?", context=ctx)`,
                  highlightLines: [10, 14, 21],
                },
                {
                  label: 'Persistent Sessions',
                  language: 'python',
                  filename: 'sqlite_session.py',
                  code: `from agents import Agent, Runner, SQLiteSession

agent = Agent(
    name="Concierge",
    instructions="Remember user preferences concisely across turns.",
)

# Automatically persists and reloads message history by session_id
session = SQLiteSession("conversation_42", "conversations.db")

turn_1 = await Runner.run(agent, "I live in Seattle.", session=session)
turn_2 = await Runner.run(agent, "What city did I mention earlier?", session=session)
print(turn_2.final_output)  # "You mentioned Seattle."`,
                  highlightLines: [9, 11, 12],
                },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'tracing',
    title: 'Tracing & Observability',
    kicker: 'Advanced Guides',
    description:
      'Inspect every agent turn, LLM generation, tool call, and handoff out of the box—or export spans to OpenTelemetry, Langfuse, Braintrust, and custom sinks.',
    readTime: '4 min read',
    topNav: 'guides',
    githubPath: 'docs/tracing.md',
    sections: [
      {
        id: 'grouping-traces',
        title: 'Grouping Multi-Run Workflows',
        level: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'By default, each Runner.run() invocation creates a trace. Wrap multiple runs inside a with trace("Workflow Name"): context block to unify them into a single end-to-end timeline.',
          },
          {
            type: 'code',
            code: {
              id: 'tracing-workflow',
              tabs: [
                {
                  label: 'trace() Context',
                  language: 'python',
                  filename: 'grouped_trace.py',
                  code: `from agents import Agent, Runner, trace

writer = Agent(name="Drafter", instructions="Draft a concise product pitch.")
editor = Agent(name="Editor", instructions="Tighten clarity and fix tone.")

with trace("Product Pitch Pipeline", metadata={"campaign": "q4-launch"}):
    draft = await Runner.run(writer, "Pitch an AI code review CLI.")
    polished = await Runner.run(editor, f"Polish this draft:\\n{draft.final_output}")
    print(polished.final_output)`,
                  highlightLines: [6],
                },
                {
                  label: 'Custom Processor',
                  language: 'python',
                  filename: 'custom_processor.py',
                  code: `from agents.tracing import TracingProcessor, add_trace_processor

class MetricsTraceProcessor(TracingProcessor):
    def on_trace_start(self, trace) -> None:
        pass

    def on_span_end(self, span) -> None:
        print(f"span={span.span_data.type} id={span.span_id}")

    def on_trace_end(self, trace) -> None:
        print(f"trace_complete={trace.name}")

    def shutdown(self) -> None: ...
    def force_flush(self) -> None: ...

add_trace_processor(MetricsTraceProcessor())`,
                  highlightLines: [3, 16],
                },
              ],
            },
          },
        ],
      },
      {
        id: 'span-inspector',
        title: 'Interactive Span Waterfall',
        level: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'Explore how a production multi-agent trace breaks down wall-clock latency across guardrails, LLM inference, tool calls, and handoffs.',
          },
          {
            type: 'diagram',
            diagram: 'tracing-waterfall',
          },
        ],
      },
    ],
  },
  {
    slug: 'mcp',
    title: 'Model Context Protocol (MCP)',
    kicker: 'Advanced Guides',
    description:
      'Connect agents to any local stdio, Server-Sent Events (SSE), or Streamable HTTP MCP server with automatic tool discovery and server-wide guardrails.',
    readTime: '4 min read',
    topNav: 'guides',
    githubPath: 'docs/mcp.md',
    sections: [
      {
        id: 'mcp-servers',
        title: 'Connecting MCP Servers',
        level: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'The SDK natively supports MCP server lifecycles via async context managers. Enable cache_tools_list=True when your MCP server exposes a stable tool catalog to eliminate redundant list_tools roundtrips.',
          },
          {
            type: 'code',
            code: {
              id: 'mcp-stdio',
              tabs: [
                {
                  label: 'Stdio MCP Server',
                  language: 'python',
                  filename: 'mcp_filesystem.py',
                  code: `from agents import Agent, Runner
from agents.mcp import MCPServerStdio

async def run_filesystem_agent() -> None:
    async with MCPServerStdio(
        name="Workspace Filesystem",
        params={
            "command": "npx",
            "args": ["-y", "@modelcontextprotocol/server-filesystem", "./docs"],
        },
        cache_tools_list=True,
    ) as fs_server:
        agent = Agent(
            name="Docs Auditor",
            instructions="Inspect markdown docs using filesystem tools.",
            mcp_servers=[fs_server],
        )
        result = await Runner.run(agent, "List all markdown files in ./docs.")
        print(result.final_output)`,
                  highlightLines: [5, 11, 16],
                },
                {
                  label: 'Streamable HTTP',
                  language: 'python',
                  filename: 'mcp_http.py',
                  code: `from agents import Agent
from agents.mcp import MCPServerStreamableHttp

async with MCPServerStreamableHttp(
    name="Internal CRM MCP",
    params={
        "url": "https://mcp.internal.example.com/v1",
        "headers": {"Authorization": "Bearer ..."},
    },
    cache_tools_list=True,
) as crm_server:
    agent = Agent(
        name="Account Researcher",
        instructions="Query CRM context before summarizing renewal risks.",
        mcp_servers=[crm_server],
    )`,
                  highlightLines: [4, 15],
                },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'models',
    title: 'Models & Providers',
    kicker: 'Advanced Guides',
    description:
      'Use OpenAI Responses API by default, mix specialized models per agent, or connect 100+ external providers using LiteLLM and custom ModelProvider hooks.',
    readTime: '4 min read',
    topNav: 'guides',
    githubPath: 'docs/models/index.md',
    sections: [
      {
        id: 'mixing-models',
        title: 'Mixing Models Across Agents',
        level: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'Different agents in the same workflow can run on different models—for example, using a fast mini model for triage routing and a flagship reasoning model for synthesis.',
          },
          {
            type: 'code',
            code: {
              id: 'models-litellm',
              tabs: [
                {
                  label: 'OpenAI Models',
                  language: 'python',
                  code: `from agents import Agent, ModelSettings

router = Agent(
    name="Fast Router",
    model="gpt-4.1-mini",
    instructions="Classify incoming queries rapidly.",
)

architect = Agent(
    name="Principal Architect",
    model="o3-mini",
    model_settings=ModelSettings(reasoning={"effort": "medium"}),
    instructions="Design fault-tolerant distributed systems.",
)`,
                },
                {
                  label: 'LiteLLM Provider',
                  language: 'python',
                  code: `from agents import Agent, Runner
from agents.extensions.models.litellm_model import LitellmModel

agent = Agent(
    name="Multi-Provider Analyst",
    model=LitellmModel(
        model="anthropic/claude-3-7-sonnet-latest",
        api_key=ANTHROPIC_API_KEY,
    ),
    instructions="Analyze legal clauses concisely.",
)

result = await Runner.run(agent, "Summarize the indemnification clause.")`,
                  highlightLines: [6],
                },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'voice-realtime',
    title: 'Voice & Realtime Agents',
    kicker: 'Advanced Guides',
    description:
      'Build low-latency spoken assistants using composable VoicePipeline workflows (STT -> Agent -> TTS) or native multimodal Realtime sessions.',
    readTime: '4 min read',
    topNav: 'guides',
    githubPath: 'docs/voice/quickstart.md',
    sections: [
      {
        id: 'voice-pipeline',
        title: 'VoicePipeline Architecture',
        level: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'VoicePipeline wraps any standard Agent into a streaming audio workflow: transcribing incoming audio buffers, executing agent tool calls and handoffs, and streaming synthesized speech frames back to the caller.',
          },
          {
            type: 'code',
            code: {
              id: 'voice-pipeline-code',
              tabs: [
                {
                  label: 'VoicePipeline',
                  language: 'python',
                  filename: 'voice_assistant.py',
                  code: `import numpy as np
from agents import Agent
from agents.voice import AudioInput, SingleAgentVoiceWorkflow, VoicePipeline

agent = Agent(
    name="Voice Concierge",
    instructions="Keep spoken responses crisp, natural, and under two sentences.",
)

async def handle_audio(pcm_buffer: np.ndarray) -> None:
    pipeline = VoicePipeline(workflow=SingleAgentVoiceWorkflow(agent))
    audio_input = AudioInput(buffer=pcm_buffer)
    result = await pipeline.run(audio_input)

    async for event in result.stream():
        if event.type == "voice_stream_event_audio":
            play_audio_chunk(event.data)`,
                  highlightLines: [11, 13, 15],
                },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'orchestration',
    title: 'Multi-Agent Orchestration',
    kicker: 'Examples & Patterns',
    description:
      'Production-proven orchestration patterns combining parallel asyncio.gather fan-out, evaluator-optimizer loops, and deterministic Python pipelines.',
    readTime: '5 min read',
    topNav: 'examples',
    githubPath: 'docs/multi_agent.md',
    sections: [
      {
        id: 'parallel-fanout',
        title: 'Parallel Fan-Out & Synthesis',
        level: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'Because agents run on standard Python coroutines, you can parallelize independent specialist agents with asyncio.gather() and feed their combined outputs into a synthesis agent—cutting end-to-end latency dramatically.',
          },
          {
            type: 'code',
            code: {
              id: 'orchestration-parallel',
              title: 'parallel_research.py',
              tabs: [
                {
                  label: 'Parallel Fan-Out',
                  language: 'python',
                  filename: 'parallel_research.py',
                  code: `import asyncio
from agents import Agent, Runner, trace

security_reviewer = Agent(
    name="Security Reviewer",
    instructions="Identify auth, injection, and secret-handling risks.",
)
perf_reviewer = Agent(
    name="Performance Reviewer",
    instructions="Identify N+1 queries, memory leaks, and blocking I/O.",
)
lead_reviewer = Agent(
    name="Staff Engineer",
    instructions="Synthesize specialist reviews into one prioritized checklist.",
)

async def review_pull_request(diff: str) -> str:
    with trace("PR Multi-Agent Review"):
        sec_res, perf_res = await asyncio.gather(
            Runner.run(security_reviewer, diff),
            Runner.run(perf_reviewer, diff),
        )
        combined = (
            f"Security findings:\\n{sec_res.final_output}\\n\\n"
            f"Performance findings:\\n{perf_res.final_output}"
        )
        final = await Runner.run(lead_reviewer, combined)
        return final.final_output`,
                  highlightLines: [19, 20, 21, 27],
                },
              ],
              sandbox: {
                editableInput: false,
                scenarios: [
                  {
                    id: 'pr-diff',
                    label: 'Run PR Review Fan-Out',
                    input: 'PR #418: Added /api/export endpoint querying user_orders inside loop',
                    output:
                      'Priority Checklist (PR #418)\n1. [High · Security] Verify session ownership before exporting rows for order_id.\n2. [High · Performance] Replace per-order SQL query inside loop with a single batched JOIN.\n3. [Medium · Reliability] Stream CSV rows instead of buffering the full export in memory.',
                    finalAgent: 'Staff Engineer',
                    tokens: { input: 312, output: 118 },
                    durationMs: 842,
                    status: 'completed',
                    spans: [
                      {
                        id: 'p1',
                        name: 'Agent: Security Reviewer (Parallel)',
                        kind: 'agent',
                        startMs: 0,
                        durationMs: 412,
                        detail: 'Found missing tenant authorization check',
                      },
                      {
                        id: 'p2',
                        name: 'Agent: Performance Reviewer (Parallel)',
                        kind: 'agent',
                        startMs: 0,
                        durationMs: 446,
                        detail: 'Detected N+1 query and full-buffer CSV export',
                      },
                      {
                        id: 'p3',
                        name: 'Agent: Staff Engineer (Synthesize)',
                        kind: 'agent',
                        startMs: 446,
                        durationMs: 396,
                        detail: 'Merged findings into 3 prioritized action items',
                      },
                    ],
                  },
                ],
              },
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'api-reference',
    title: 'Python API Reference',
    kicker: 'API Reference',
    description:
      'Interactive reference of core classes, decorators, runner methods, session backends, and exception types exposed by the agents package.',
    readTime: 'Reference',
    topNav: 'reference',
    githubPath: 'docs/ref/index.md',
    sections: [
      {
        id: 'symbol-index',
        title: 'Core Symbols',
        level: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'Filter by category or search by symbol name to inspect signatures, parameter types, and jump directly to conceptual guides.',
          },
          {
            type: 'api-explorer',
          },
        ],
      },
    ],
  },
];

export const API_SYMBOLS: ApiSymbol[] = [
  {
    name: 'Agent',
    module: 'agents',
    kind: 'Class',
    signature:
      'class Agent(Generic[TContext]): (name, instructions=None, model=None, tools=[], handoffs=[], output_type=None, input_guardrails=[], output_guardrails=[], mcp_servers=[])',
    summary: 'Core autonomous LLM unit configured with prompts, tools, handoffs, and guardrails.',
    docSlug: 'agents',
    params: [
      { name: 'name', type: 'str', desc: 'Unique human-readable name for the agent.' },
      { name: 'instructions', type: 'str | Callable', desc: 'Static or dynamic developer prompt.' },
      { name: 'tools', type: 'list[Tool]', desc: 'Callable function, hosted, or agent tools.' },
      { name: 'output_type', type: 'type[Any]', desc: 'Pydantic model or dataclass for structured output.' },
    ],
  },
  {
    name: 'Runner.run',
    module: 'agents',
    kind: 'Function',
    signature:
      'async def Runner.run(starting_agent, input, *, context=None, max_turns=10, hooks=None, run_config=None, session=None) -> RunResult',
    summary: 'Executes the asynchronous agent loop until final output, handoff completion, or max_turns.',
    docSlug: 'running-agents',
    params: [
      { name: 'starting_agent', type: 'Agent[TContext]', desc: 'Entry agent that receives initial input.' },
      { name: 'input', type: 'str | list[TResponseInputItem]', desc: 'Prompt string or message history.' },
      { name: 'context', type: 'TContext | None', desc: 'Local dependency object injected into tools and hooks.' },
      { name: 'session', type: 'Session | None', desc: 'Optional persistent conversation backend.' },
    ],
  },
  {
    name: 'Runner.run_streamed',
    module: 'agents',
    kind: 'Function',
    signature:
      'def Runner.run_streamed(starting_agent, input, *, context=None, max_turns=10, run_config=None, session=None) -> RunResultStreaming',
    summary: 'Launches a streaming run yielding token deltas, tool call items, and agent switch events.',
    docSlug: 'streaming',
    params: [
      { name: 'starting_agent', type: 'Agent[TContext]', desc: 'Entry agent for the streamed loop.' },
      { name: 'input', type: 'str | list[TResponseInputItem]', desc: 'Initial user prompt or items.' },
    ],
  },
  {
    name: '@function_tool',
    module: 'agents',
    kind: 'Decorator',
    signature:
      '@function_tool(func=None, *, name_override=None, description_override=None, strict_mode=True) -> FunctionTool',
    summary: 'Converts a typed sync or async Python function into a schema-validated tool for LLM calling.',
    docSlug: 'tools',
    params: [
      { name: 'name_override', type: 'str | None', desc: 'Custom tool name exposed to the model.' },
      { name: 'strict_mode', type: 'bool', desc: 'Enforces strict JSON Schema validation (default True).' },
    ],
  },
  {
    name: 'handoff',
    module: 'agents',
    kind: 'Function',
    signature:
      'def handoff(agent, *, tool_name_override=None, on_handoff=None, input_type=None, input_filter=None) -> Handoff',
    summary: 'Customizes delegation to another agent with callbacks, typed handoff payloads, and history filtering.',
    docSlug: 'handoffs',
    params: [
      { name: 'agent', type: 'Agent[TContext]', desc: 'Destination specialist agent.' },
      { name: 'on_handoff', type: 'Callable', desc: 'Async hook invoked right before control transfers.' },
      { name: 'input_filter', type: 'HandoffInputFilter', desc: 'Transforms conversation items seen by target agent.' },
    ],
  },
  {
    name: '@input_guardrail / @output_guardrail',
    module: 'agents',
    kind: 'Decorator',
    signature:
      '@input_guardrail(func) -> InputGuardrail | @output_guardrail(func) -> OutputGuardrail',
    summary: 'Registers policy and schema validation checks that halt execution when tripwire_triggered=True.',
    docSlug: 'guardrails',
    params: [
      { name: 'ctx', type: 'RunContextWrapper', desc: 'Accesses shared local context during validation.' },
      { name: 'agent', type: 'Agent', desc: 'The agent currently under validation.' },
    ],
  },
  {
    name: 'RunContextWrapper',
    module: 'agents',
    kind: 'Type',
    signature: 'class RunContextWrapper(Generic[TContext]): context: TContext, usage: Usage',
    summary: 'Carries user-defined local dependencies and live token usage counters across tools and hooks.',
    docSlug: 'context-sessions',
    params: [
      { name: 'context', type: 'TContext', desc: 'Your injected local dependency object.' },
      { name: 'usage', type: 'Usage', desc: 'Aggregated request, input, and output token statistics.' },
    ],
  },
  {
    name: 'SQLiteSession',
    module: 'agents',
    kind: 'Class',
    signature: 'class SQLiteSession(session_id: str, db_path: str | Path = ":memory:")',
    summary: 'Zero-configuration local SQLite session backend for persisting multi-turn conversation state.',
    docSlug: 'context-sessions',
    params: [
      { name: 'session_id', type: 'str', desc: 'Unique conversation thread identifier.' },
      { name: 'db_path', type: 'str | Path', desc: 'Path to SQLite file or in-memory store.' },
    ],
  },
  {
    name: 'trace',
    module: 'agents',
    kind: 'Function',
    signature: 'def trace(workflow_name: str, *, trace_id=None, group_id=None, metadata=None) -> Trace',
    summary: 'Context manager grouping multiple Runner executions and custom spans into one unified trace.',
    docSlug: 'tracing',
    params: [
      { name: 'workflow_name', type: 'str', desc: 'Display title in the OpenAI Traces dashboard.' },
      { name: 'group_id', type: 'str | None', desc: 'Links separate traces belonging to the same user session.' },
    ],
  },
  {
    name: 'MCPServerStdio',
    module: 'agents.mcp',
    kind: 'Class',
    signature: 'class MCPServerStdio(params: MCPServerStdioParams, *, cache_tools_list=False, name=None)',
    summary: 'Async context manager connecting an Agent to a local Model Context Protocol server over stdio.',
    docSlug: 'mcp',
    params: [
      { name: 'params', type: 'MCPServerStdioParams', desc: 'Command, args, and environment variables.' },
      { name: 'cache_tools_list', type: 'bool', desc: 'Caches tool schemas across runs for lower latency.' },
    ],
  },
  {
    name: 'InputGuardrailTripwireTriggered',
    module: 'agents.exceptions',
    kind: 'Exception',
    signature: 'class InputGuardrailTripwireTriggered(AgentsException): guardrail_result: InputGuardrailResult',
    summary: 'Raised immediately when an input guardrail flags a request with tripwire_triggered=True.',
    docSlug: 'guardrails',
    params: [
      { name: 'guardrail_result', type: 'InputGuardrailResult', desc: 'Contains output_info and guardrail metadata.' },
    ],
  },
];
