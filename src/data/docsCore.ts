import { DocPage } from '../types/docs';

export const CORE_DOC_PAGES: DocPage[] = [
  {
    slug: 'overview',
    title: 'OpenAI Agents SDK',
    kicker: 'Getting Started',
    description:
      'A lightweight, production-ready Python framework for building multi-agent workflows with minimal abstractions, native handoffs, parallel guardrails, and built-in tracing.',
    readTime: '3 min read',
    topNav: 'docs',
    githubPath: 'docs/index.md',
    sections: [
      {
        id: 'why-agents-sdk',
        title: 'Design Principles',
        level: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'The OpenAI Agents SDK is the production evolution of Swarm. It provides a small set of composable primitives that are powerful enough for complex multi-agent orchestration yet simple enough to learn in a single afternoon.',
          },
          {
            type: 'list',
            items: [
              {
                lead: 'Python-first orchestration:',
                text: 'Use standard Python control flow, async/await, and Pydantic models rather than learning a custom domain-specific graph language.',
              },
              {
                lead: 'Minimal core primitives:',
                text: 'Agents, Handoffs, Guardrails, Tools, and Sessions cover the vast majority of real-world agentic patterns cleanly.',
              },
              {
                lead: 'Built-in observability:',
                text: 'Every agent run automatically emits structured traces capturing LLM calls, tool executions, handoffs, and guardrail evaluations.',
              },
              {
                lead: 'Provider flexibility:',
                text: 'Works out of the box with OpenAI Responses and Chat Completions APIs, plus 100+ external models via LiteLLM and custom ModelProvider hooks.',
              },
            ],
          },
        ],
      },
      {
        id: 'core-primitives',
        title: 'Core Primitives',
        level: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'Every application built with openai-agents composes four foundational concepts. Select any guide below to inspect live patterns and runnable examples.',
          },
          {
            type: 'cards',
            cards: [
              {
                title: 'Agents & Runner',
                description:
                  'Configure an LLM with instructions, tools, structured Pydantic output types, and run it through an automatic tool-calling execution loop.',
                targetSlug: 'agents',
                meta: 'Core Primitive · 5 min read',
              },
              {
                title: 'Handoffs',
                description:
                  'Delegate control dynamically between specialized agents so triage routers can transfer conversations to billing, engineering, or language specialists.',
                targetSlug: 'handoffs',
                meta: 'Multi-Agent · 4 min read',
              },
              {
                title: 'Function & Hosted Tools',
                description:
                  'Turn any typed Python function into a validated schema tool with @function_tool, or attach hosted WebSearchTool, FileSearchTool, and MCP servers.',
                targetSlug: 'tools',
                meta: 'Capabilities · 5 min read',
              },
              {
                title: 'Guardrails & Tracing',
                description:
                  'Validate inputs and outputs in parallel with fast tripwire exceptions while visualizing every execution span in real time.',
                targetSlug: 'guardrails',
                meta: 'Safety & Ops · 5 min read',
              },
            ],
          },
        ],
      },
      {
        id: 'hello-world-preview',
        title: 'First Look',
        level: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'Create an Agent with a name and instructions, then execute it with Runner.run_sync or async Runner.run. Try running the interactive example below to inspect the live execution trace.',
          },
          {
            type: 'code',
            code: {
              id: 'overview-hello-world',
              title: 'hello_world.py',
              tabs: [
                {
                  label: 'Sync',
                  language: 'python',
                  filename: 'hello_world.py',
                  code: `from agents import Agent, Runner

agent = Agent(
    name="Assistant",
    instructions="You are a concise technical assistant who explains concepts clearly.",
)

result = Runner.run_sync(
    agent,
    "Write a haiku about recursion in programming.",
)
print(result.final_output)`,
                  highlightLines: [3, 8],
                },
                {
                  label: 'Async',
                  language: 'python',
                  filename: 'hello_world_async.py',
                  code: `import asyncio
from agents import Agent, Runner

agent = Agent(
    name="Assistant",
    instructions="You are a concise technical assistant who explains concepts clearly.",
)

async def main() -> None:
    result = await Runner.run(
        agent,
        "Write a haiku about recursion in programming.",
    )
    print(result.final_output)

if __name__ == "__main__":
    asyncio.run(main())`,
                  highlightLines: [10, 14],
                },
              ],
              sandbox: {
                editableInput: true,
                scenarios: [
                  {
                    id: 'haiku',
                    label: 'Recursion haiku',
                    input: 'Write a haiku about recursion in programming.',
                    output:
                      'Code within the code,\nFunctions calling themselves home,\nBase case brings the calm.',
                    finalAgent: 'Assistant',
                    tokens: { input: 34, output: 21 },
                    durationMs: 412,
                    status: 'completed',
                    spans: [
                      {
                        id: 's1',
                        name: 'Agent: Assistant',
                        kind: 'agent',
                        startMs: 0,
                        durationMs: 412,
                        detail: 'Runner.run_sync loop (1 turn)',
                      },
                      {
                        id: 's2',
                        name: 'Response API · gpt-4.1',
                        kind: 'llm',
                        startMs: 18,
                        durationMs: 382,
                        detail: '34 input tokens → 21 output tokens',
                      },
                    ],
                  },
                  {
                    id: 'async-explain',
                    label: 'Explain asyncio',
                    input: 'Explain Python asyncio in one sentence.',
                    output:
                      'Python asyncio runs concurrent I/O-bound tasks on a single thread by cooperatively suspending coroutines at await points while an event loop drives ready work.',
                    finalAgent: 'Assistant',
                    tokens: { input: 31, output: 30 },
                    durationMs: 468,
                    status: 'completed',
                    spans: [
                      {
                        id: 's1',
                        name: 'Agent: Assistant',
                        kind: 'agent',
                        startMs: 0,
                        durationMs: 468,
                        detail: 'Runner.run_sync loop (1 turn)',
                      },
                      {
                        id: 's2',
                        name: 'Response API · gpt-4.1',
                        kind: 'llm',
                        startMs: 14,
                        durationMs: 441,
                        detail: '31 input tokens → 30 output tokens',
                      },
                    ],
                  },
                ],
              },
            },
          },
        ],
      },
      {
        id: 'execution-architecture',
        title: 'How the Agent Loop Works',
        level: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'When you invoke Runner.run(), the SDK manages a deterministic loop that resolves tool calls, agent handoffs, and guardrails until a final structured or text output is returned or max_turns is reached.',
          },
          {
            type: 'diagram',
            diagram: 'agent-loop',
          },
        ],
      },
    ],
  },
  {
    slug: 'quickstart',
    title: 'Quickstart',
    kicker: 'Getting Started',
    description:
      'Install the OpenAI Agents SDK, configure your environment, and ship a multi-agent triage workflow with guardrails in under five minutes.',
    readTime: '5 min read',
    topNav: 'docs',
    githubPath: 'docs/quickstart.md',
    sections: [
      {
        id: 'installation',
        title: 'Install the Package',
        level: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'The SDK requires Python 3.9 or newer. Create an isolated virtual environment and install openai-agents using your preferred package manager.',
          },
          {
            type: 'code',
            code: {
              id: 'quickstart-install',
              tabs: [
                {
                  label: 'pip',
                  language: 'bash',
                  code: `python -m venv .venv
source .venv/bin/activate
pip install openai-agents`,
                },
                {
                  label: 'uv',
                  language: 'bash',
                  code: `uv venv
source .venv/bin/activate
uv add openai-agents`,
                },
                {
                  label: 'poetry',
                  language: 'bash',
                  code: `poetry init -n
poetry add openai-agents`,
                },
              ],
            },
          },
          {
            type: 'callout',
            callout: {
              kind: 'tip',
              title: 'Optional extras for Voice & LiteLLM',
              body: 'Install openai-agents[voice] for real-time audio pipelines or openai-agents[litellm] to connect Anthropic, Gemini, and self-hosted models through a unified interface.',
            },
          },
        ],
      },
      {
        id: 'environment-setup',
        title: 'Configure Your API Key',
        level: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'Export your OpenAI API key so the default Responses API client can authenticate requests and upload execution traces automatically.',
          },
          {
            type: 'code',
            code: {
              id: 'quickstart-env',
              tabs: [
                {
                  label: 'macOS / Linux',
                  language: 'bash',
                  code: `export OPENAI_API_KEY="sk-proj-..."`,
                },
                {
                  label: 'Windows PowerShell',
                  language: 'bash',
                  code: `$env:OPENAI_API_KEY="sk-proj-..."`,
                },
              ],
            },
          },
        ],
      },
      {
        id: 'multi-agent-quickstart',
        title: 'Build a Multi-Agent Triage System',
        level: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'Combine specialized agents, handoffs, and an input guardrail into a single script. Test both valid homework questions and off-topic requests using the interactive runner below.',
          },
          {
            type: 'code',
            code: {
              id: 'quickstart-triage',
              title: 'triage_homework.py',
              tabs: [
                {
                  label: 'Full Example',
                  language: 'python',
                  filename: 'triage_homework.py',
                  code: `import asyncio
from pydantic import BaseModel
from agents import Agent, GuardrailFunctionOutput, InputGuardrail, Runner
from agents.exceptions import InputGuardrailTripwireTriggered

class HomeworkCheck(BaseModel):
    is_homework: bool
    reasoning: str

guardrail_agent = Agent(
    name="Guardrail Check",
    instructions="Determine if the user is asking about school homework.",
    output_type=HomeworkCheck,
)

math_tutor = Agent(
    name="Math Tutor",
    handoff_description="Specialist agent for algebra, calculus, and math questions",
    instructions="Provide clear step-by-step mathematical explanations.",
)

history_tutor = Agent(
    name="History Tutor",
    handoff_description="Specialist agent for historical events and context",
    instructions="Explain historical events with dates and primary causes.",
)

async def homework_guardrail(ctx, agent, input_data):
    result = await Runner.run(guardrail_agent, input_data, context=ctx.context)
    final_output = result.final_output_as(HomeworkCheck)
    return GuardrailFunctionOutput(
        output_info=final_output,
        tripwire_triggered=not final_output.is_homework,
    )

triage_agent = Agent(
    name="Triage Agent",
    instructions="Route the student's homework question to the right tutor.",
    handoffs=[history_tutor, math_tutor],
    input_guardrails=[InputGuardrail(guardrail_function=homework_guardrail)],
)

async def main():
    try:
        result = await Runner.run(triage_agent, "Who was the first president of the US?")
        print(result.final_output)
    except InputGuardrailTripwireTriggered as exc:
        print("Guardrail tripped:", exc.guardrail_result.output.output_info)

asyncio.run(main())`,
                  highlightLines: [28, 39, 40],
                },
              ],
              sandbox: {
                editableInput: false,
                scenarios: [
                  {
                    id: 'history-q',
                    label: 'History question',
                    input: 'Who was the first president of the United States?',
                    output:
                      'George Washington served as the first President of the United States from April 30, 1789 to March 4, 1797. Unanimously elected by the Electoral College, he established foundational precedents including the two-term tradition and the presidential Cabinet.',
                    finalAgent: 'History Tutor',
                    tokens: { input: 142, output: 54 },
                    durationMs: 784,
                    status: 'completed',
                    spans: [
                      {
                        id: 'q1',
                        name: 'InputGuardrail: homework_guardrail',
                        kind: 'guardrail',
                        startMs: 0,
                        durationMs: 210,
                        detail: 'is_homework=True · passed concurrently',
                      },
                      {
                        id: 'q2',
                        name: 'Agent: Triage Agent',
                        kind: 'agent',
                        startMs: 0,
                        durationMs: 318,
                        detail: 'Selected transfer_to_history_tutor',
                      },
                      {
                        id: 'q3',
                        name: 'Handoff → History Tutor',
                        kind: 'handoff',
                        startMs: 318,
                        durationMs: 12,
                        detail: 'Conversation state transferred',
                      },
                      {
                        id: 'q4',
                        name: 'Agent: History Tutor',
                        kind: 'agent',
                        startMs: 330,
                        durationMs: 454,
                        detail: 'Generated final grounded response',
                      },
                    ],
                  },
                  {
                    id: 'math-q',
                    label: 'Math question',
                    input: 'Solve 3x + 7 = 22 step by step.',
                    output:
                      'Step 1: Subtract 7 from both sides -> 3x = 15.\nStep 2: Divide both sides by 3 -> x = 5.\nCheck: 3(5) + 7 = 15 + 7 = 22.',
                    finalAgent: 'Math Tutor',
                    tokens: { input: 136, output: 46 },
                    durationMs: 712,
                    status: 'completed',
                    spans: [
                      {
                        id: 'm1',
                        name: 'InputGuardrail: homework_guardrail',
                        kind: 'guardrail',
                        startMs: 0,
                        durationMs: 194,
                        detail: 'is_homework=True · passed concurrently',
                      },
                      {
                        id: 'm2',
                        name: 'Agent: Triage Agent',
                        kind: 'agent',
                        startMs: 0,
                        durationMs: 288,
                        detail: 'Selected transfer_to_math_tutor',
                      },
                      {
                        id: 'm3',
                        name: 'Handoff → Math Tutor',
                        kind: 'handoff',
                        startMs: 288,
                        durationMs: 10,
                        detail: 'Conversation state transferred',
                      },
                      {
                        id: 'm4',
                        name: 'Agent: Math Tutor',
                        kind: 'agent',
                        startMs: 298,
                        durationMs: 414,
                        detail: 'Generated step-by-step algebra solution',
                      },
                    ],
                  },
                  {
                    id: 'tripwire-q',
                    label: 'Off-topic (Trips Guardrail)',
                    input: 'What is the best espresso machine under $500?',
                    output:
                      'InputGuardrailTripwireTriggered: Guardrail tripped\noutput_info=HomeworkCheck(is_homework=False, reasoning="User is asking for consumer shopping advice rather than academic homework.")',
                    finalAgent: 'Triage Agent (Halted)',
                    tokens: { input: 68, output: 24 },
                    durationMs: 215,
                    status: 'tripwire',
                    spans: [
                      {
                        id: 't1',
                        name: 'InputGuardrail: homework_guardrail',
                        kind: 'guardrail',
                        startMs: 0,
                        durationMs: 208,
                        detail: 'is_homework=False · tripwire_triggered=True',
                        status: 'tripped',
                      },
                      {
                        id: 't2',
                        name: 'Agent: Triage Agent (Cancelled)',
                        kind: 'agent',
                        startMs: 0,
                        durationMs: 215,
                        detail: 'Aborted run immediately on tripwire exception',
                        status: 'tripped',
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
    slug: 'agents',
    title: 'Agents',
    kicker: 'Core Primitives',
    description:
      'Agents are the primary building block of the SDK—pairing an LLM with system instructions, callable tools, typed Pydantic outputs, and lifecycle hooks.',
    readTime: '5 min read',
    topNav: 'docs',
    githubPath: 'docs/agents.md',
    sections: [
      {
        id: 'basic-configuration',
        title: 'Basic Configuration',
        level: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'An Agent instance is lightweight and immutable-friendly. You define its identity, developer prompt (instructions), optional model override, ModelSettings, and connected capabilities.',
          },
          {
            type: 'code',
            code: {
              id: 'agents-basic',
              tabs: [
                {
                  label: 'Agent Definition',
                  language: 'python',
                  filename: 'support_agent.py',
                  code: `from agents import Agent, ModelSettings, function_tool

@function_tool
def lookup_order_status(order_id: str) -> str:
    """Fetch fulfillment status for an e-commerce order."""
    return f"Order {order_id}: Shipped via UPS Ground, arriving Thursday."

support_agent = Agent(
    name="Order Specialist",
    instructions="Help customers verify order status accurately using tools.",
    model="gpt-4.1",
    model_settings=ModelSettings(temperature=0.2, tool_choice="auto"),
    tools=[lookup_order_status],
)`,
                  highlightLines: [8, 11, 12],
                },
              ],
            },
          },
          {
            type: 'table',
            table: {
              caption: 'Key Agent constructor parameters',
              headers: ['Parameter', 'Type', 'Default', 'Description'],
              rows: [
                {
                  name: 'name',
                  type: 'str',
                  defaultVal: 'required',
                  description: 'Human-readable identifier shown in traces and handoff tool names.',
                },
                {
                  name: 'instructions',
                  type: 'str | Callable',
                  defaultVal: 'None',
                  description: 'Static system prompt or dynamic function receiving RunContextWrapper and Agent.',
                },
                {
                  name: 'model',
                  type: 'str | Model',
                  defaultVal: '"gpt-4.1"',
                  description: 'Model name or custom Model implementation used for completions.',
                },
                {
                  name: 'tools',
                  type: 'list[Tool]',
                  defaultVal: '[]',
                  description: 'Function tools, hosted OpenAI tools, or agents wrapped via as_tool().',
                },
                {
                  name: 'output_type',
                  type: 'type[Any]',
                  defaultVal: 'str',
                  description: 'Pydantic BaseModel, dataclass, or TypedDict enforcing structured JSON outputs.',
                },
                {
                  name: 'handoffs',
                  type: 'list[Agent | Handoff]',
                  defaultVal: '[]',
                  description: 'Sub-agents that this agent may delegate full conversation control to.',
                },
              ],
            },
          },
        ],
      },
      {
        id: 'structured-outputs',
        title: 'Structured Outputs & Dynamic Instructions',
        level: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'Pass any Pydantic BaseModel to output_type to guarantee schema-valid responses. Combine this with callable instructions to personalize system prompts from dependency-injected runtime context.',
          },
          {
            type: 'code',
            code: {
              id: 'agents-structured',
              tabs: [
                {
                  label: 'Structured Output',
                  language: 'python',
                  filename: 'structured_extract.py',
                  code: `from pydantic import BaseModel
from agents import Agent, RunContextWrapper, Runner

class UserProfile(BaseModel):
    user_name: str
    plan_tier: str

class CalendarEvent(BaseModel):
    title: str
    date: str
    participants: list[str]

def dynamic_instructions(
    ctx: RunContextWrapper[UserProfile],
    agent: Agent[UserProfile],
) -> str:
    return (
        f"Extract structured calendar events for {ctx.context.user_name} "
        f"({ctx.context.plan_tier} workspace)."
    )

extractor = Agent[UserProfile](
    name="Calendar Extractor",
    instructions=dynamic_instructions,
    output_type=CalendarEvent,
)`,
                  highlightLines: [13, 25],
                },
                {
                  label: 'Cloning Agents',
                  language: 'python',
                  filename: 'clone_agent.py',
                  code: `pirate_agent = Agent(
    name="Pirate",
    instructions="Write concise answers in pirate dialect.",
    model="gpt-4.1",
)

# Create a variant without mutating the base agent
robot_agent = pirate_agent.clone(
    name="Robot",
    instructions="Write concise answers with crisp mechanical precision.",
)`,
                  highlightLines: [8],
                },
              ],
              sandbox: {
                editableInput: false,
                scenarios: [
                  {
                    id: 'calendar-parse',
                    label: 'Parse meeting invite',
                    input: 'Schedule Q4 Architecture Review with Elena and Marcus on 2026-10-14.',
                    output:
                      'CalendarEvent(\n  title="Q4 Architecture Review",\n  date="2026-10-14",\n  participants=["Elena", "Marcus"]\n)',
                    finalAgent: 'Calendar Extractor',
                    tokens: { input: 94, output: 31 },
                    durationMs: 438,
                    status: 'completed',
                    spans: [
                      {
                        id: 'a1',
                        name: 'Agent: Calendar Extractor',
                        kind: 'agent',
                        startMs: 0,
                        durationMs: 438,
                        detail: 'Resolved dynamic_instructions(UserProfile)',
                      },
                      {
                        id: 'a2',
                        name: 'Structured Output · CalendarEvent',
                        kind: 'llm',
                        startMs: 12,
                        durationMs: 416,
                        detail: 'Validated Pydantic schema with 0 retries',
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
    slug: 'running-agents',
    title: 'Running Agents',
    kicker: 'Core Primitives',
    description:
      'Execute agents asynchronously, synchronously, or with token-by-token streaming while controlling max turns, RunConfig overrides, and multi-turn history.',
    readTime: '4 min read',
    topNav: 'docs',
    githubPath: 'docs/running_agents.md',
    sections: [
      {
        id: 'runner-methods',
        title: 'Three Ways to Run',
        level: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'The Runner class provides three entry points that share the exact same underlying agent loop. Prefer async Runner.run() in web servers and production services.',
          },
          {
            type: 'code',
            code: {
              id: 'runner-modes',
              tabs: [
                {
                  label: 'Runner.run (Async)',
                  language: 'python',
                  code: `from agents import Agent, Runner

agent = Agent(name="Analyst", instructions="Summarize telemetry clearly.")

result = await Runner.run(
    agent,
    input="Summarize Q3 API error trends.",
    max_turns=8,
)
print(result.final_output)
print(result.to_input_list())  # Pass directly into next turn`,
                },
                {
                  label: 'Runner.run_sync',
                  language: 'python',
                  code: `from agents import Agent, Runner

agent = Agent(name="Analyst", instructions="Summarize telemetry clearly.")

# Convenience wrapper for scripts and CLI utilities
result = Runner.run_sync(agent, "Summarize Q3 API error trends.")
print(result.final_output)`,
                },
                {
                  label: 'RunConfig',
                  language: 'python',
                  code: `from agents import Agent, ModelSettings, RunConfig, Runner

config = RunConfig(
    model="gpt-4.1-mini",
    model_settings=ModelSettings(temperature=0.0),
    workflow_name="Quarterly Telemetry Pipeline",
    tracing_disabled=False,
)

result = await Runner.run(agent, "Check anomaly thresholds.", run_config=config)`,
                  highlightLines: [3, 6],
                },
              ],
            },
          },
        ],
      },
      {
        id: 'exceptions',
        title: 'Run Exceptions',
        level: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'All runtime exceptions inherit from AgentsException, enabling predictable fault handling around turn budgets, malformed model behavior, and guardrail tripwires.',
          },
          {
            type: 'table',
            table: {
              headers: ['Exception', 'Module', 'Trigger Condition', 'Recommended Handling'],
              rows: [
                {
                  name: 'MaxTurnsExceeded',
                  type: 'agents.exceptions',
                  defaultVal: 'Loop limit',
                  description: 'Raised when tool calls or handoffs exceed max_turns (default 10).',
                },
                {
                  name: 'ModelBehaviorError',
                  type: 'agents.exceptions',
                  defaultVal: 'Schema error',
                  description: 'Model emitted malformed JSON or invoked a non-existent tool name.',
                },
                {
                  name: 'InputGuardrailTripwireTriggered',
                  type: 'agents.exceptions',
                  defaultVal: 'Input safety',
                  description: 'An input guardrail returned tripwire_triggered=True before or during execution.',
                },
                {
                  name: 'OutputGuardrailTripwireTriggered',
                  type: 'agents.exceptions',
                  defaultVal: 'Output safety',
                  description: 'An output guardrail rejected the final generated agent response.',
                },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'tools',
    title: 'Tools',
    kicker: 'Core Primitives',
    description:
      'Equip agents with Python function tools, hosted OpenAI capabilities like Web Search and File Search, or compose sub-agents directly as callable tools.',
    readTime: '5 min read',
    topNav: 'docs',
    githubPath: 'docs/tools.md',
    sections: [
      {
        id: 'function-tools',
        title: 'Python Function Tools',
        level: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'Decorate any synchronous or asynchronous Python function with @function_tool. The SDK automatically inspects type annotations and docstrings to generate strict JSON schemas and validate arguments with Pydantic.',
          },
          {
            type: 'code',
            code: {
              id: 'tools-function',
              title: 'weather_tools.py',
              tabs: [
                {
                  label: '@function_tool',
                  language: 'python',
                  filename: 'weather_tools.py',
                  code: `from typing import Literal
from agents import Agent, Runner, function_tool

@function_tool
async def get_weather(
    city: str,
    units: Literal["celsius", "fahrenheit"] = "celsius",
) -> str:
    """Return current temperature and sky conditions for a city."""
    temps = {"Tokyo": (19, 66), "Zurich": (11, 52), "San Francisco": (16, 61)}
    c, f = temps.get(city, (20, 68))
    val = f"{c}°C" if units == "celsius" else f"{f}°F"
    return f"{city}: {val}, partly cloudy, wind 9 km/h."

weather_agent = Agent(
    name="Weather Assistant",
    instructions="Always call get_weather before answering forecast questions.",
    tools=[get_weather],
)

result = await Runner.run(weather_agent, "What is the weather in Tokyo in celsius?")
print(result.final_output)`,
                  highlightLines: [4, 5, 18],
                },
                {
                  label: 'Hosted OpenAI Tools',
                  language: 'python',
                  filename: 'hosted_tools.py',
                  code: `from agents import Agent, FileSearchTool, WebSearchTool, CodeInterpreterTool

research_agent = Agent(
    name="Research Analyst",
    instructions="Search the live web and internal vector stores to verify facts.",
    tools=[
        WebSearchTool(search_context_size="medium"),
        FileSearchTool(
            vector_store_ids=["vs_67c8a1f290ab"],
            max_num_results=4,
        ),
        CodeInterpreterTool(tool_config={"type": "code_interpreter"}),
    ],
)`,
                  highlightLines: [7, 8, 12],
                },
                {
                  label: 'Agents as Tools',
                  language: 'python',
                  filename: 'agents_as_tools.py',
                  code: `spanish_agent = Agent(
    name="Spanish Translator",
    instructions="Translate user text accurately into natural Spanish.",
)

orchestrator = Agent(
    name="Global Comms Manager",
    instructions="Use translation tools when the user requests localized copy.",
    tools=[
        spanish_agent.as_tool(
            tool_name="translate_to_spanish",
            tool_description="Translate English product copy into Spanish.",
        ),
    ],
)`,
                  highlightLines: [10],
                },
              ],
              sandbox: {
                editableInput: true,
                scenarios: [
                  {
                    id: 'tokyo-weather',
                    label: 'Tokyo (°C)',
                    input: 'What is the weather in Tokyo in celsius?',
                    output:
                      'It is currently 19°C and partly cloudy in Tokyo, with a light wind at 9 km/h.',
                    finalAgent: 'Weather Assistant',
                    tokens: { input: 112, output: 24 },
                    durationMs: 634,
                    status: 'completed',
                    spans: [
                      {
                        id: 'w1',
                        name: 'Response API · Turn 1',
                        kind: 'llm',
                        startMs: 0,
                        durationMs: 284,
                        detail: 'Emitted tool call get_weather(city="Tokyo", units="celsius")',
                      },
                      {
                        id: 'w2',
                        name: 'Tool: get_weather',
                        kind: 'tool',
                        startMs: 284,
                        durationMs: 18,
                        detail: 'Returned "Tokyo: 19°C, partly cloudy, wind 9 km/h."',
                      },
                      {
                        id: 'w3',
                        name: 'Response API · Turn 2',
                        kind: 'llm',
                        startMs: 302,
                        durationMs: 332,
                        detail: 'Synthesized final user-facing weather summary',
                      },
                    ],
                  },
                  {
                    id: 'sf-weather',
                    label: 'San Francisco (°F)',
                    input: 'Check San Francisco weather in fahrenheit.',
                    output:
                      'San Francisco is currently 61°F and partly cloudy with 9 km/h winds.',
                    finalAgent: 'Weather Assistant',
                    tokens: { input: 114, output: 19 },
                    durationMs: 598,
                    status: 'completed',
                    spans: [
                      {
                        id: 'sf1',
                        name: 'Response API · Turn 1',
                        kind: 'llm',
                        startMs: 0,
                        durationMs: 266,
                        detail: 'Emitted tool call get_weather(city="San Francisco", units="fahrenheit")',
                      },
                      {
                        id: 'sf2',
                        name: 'Tool: get_weather',
                        kind: 'tool',
                        startMs: 266,
                        durationMs: 14,
                        detail: 'Returned "San Francisco: 61°F, partly cloudy, wind 9 km/h."',
                      },
                      {
                        id: 'sf3',
                        name: 'Response API · Turn 2',
                        kind: 'llm',
                        startMs: 280,
                        durationMs: 318,
                        detail: 'Synthesized final user-facing weather summary',
                      },
                    ],
                  },
                ],
              },
            },
          },
          {
            type: 'callout',
            callout: {
              kind: 'note',
              title: 'Automatic failure recovery',
              body: 'If a function tool raises an exception, the SDK catches it via default_tool_error_function and returns a structured error message to the LLM so the agent can self-correct or ask the user for clarification.',
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'handoffs',
    title: 'Handoffs',
    kicker: 'Core Primitives',
    description:
      'Handoffs let one agent transfer full conversation ownership to a specialized sub-agent, complete with input filters and lifecycle callbacks.',
    readTime: '4 min read',
    topNav: 'docs',
    githubPath: 'docs/handoffs.md',
    sections: [
      {
        id: 'creating-handoffs',
        title: 'Creating & Customizing Handoffs',
        level: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'Under the hood, every handoff is represented to the LLM as a tool named transfer_to_<agent_name>. Use the handoff() helper whenever you need structured handoff arguments, an on_handoff side effect, or an input_filter to trim prior tool noise.',
          },
          {
            type: 'code',
            code: {
              id: 'handoffs-custom',
              title: 'escalation_handoff.py',
              tabs: [
                {
                  label: 'Custom handoff()',
                  language: 'python',
                  filename: 'escalation_handoff.py',
                  code: `from pydantic import BaseModel
from agents import Agent, RunContextWrapper, handoff
from agents.extensions import handoff_filters

class EscalationData(BaseModel):
    reason: str
    priority: str

async def log_escalation(ctx: RunContextWrapper[None], data: EscalationData) -> None:
    print(f"[Escalation] priority={data.priority} reason={data.reason}")

billing_specialist = Agent(
    name="Billing Specialist",
    instructions="Resolve invoice disputes, refunds, and subscription upgrades.",
)

triage_agent = Agent(
    name="Support Triage",
    instructions="Triage incoming support requests and escalate billing disputes.",
    handoffs=[
        handoff(
            agent=billing_specialist,
            on_handoff=log_escalation,
            input_type=EscalationData,
            input_filter=handoff_filters.remove_all_tools,
        ),
    ],
)`,
                  highlightLines: [21, 23, 24, 25],
                },
              ],
            },
          },
        ],
      },
      {
        id: 'handoff-diagram',
        title: 'Interactive Routing Flow',
        level: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'Inspect how a triage agent routes user requests across specialist agents while preserving conversation state and trace continuity.',
          },
          {
            type: 'diagram',
            diagram: 'handoff-flow',
          },
        ],
      },
      {
        id: 'handoffs-vs-tools',
        title: 'Handoffs vs. Agents as Tools',
        level: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'Choose between Handoffs and agent.as_tool() depending on whether the specialist should speak directly to the user or return a sub-result to a central coordinator.',
          },
          {
            type: 'comparison',
            comparison: [
              {
                feature: 'Conversation control',
                handoffs: 'Transferred completely to the target specialist agent',
                agentsAsTools: 'Retained by the central orchestrator agent',
              },
              {
                feature: 'Visible speaker',
                handoffs: 'Specialist replies directly to the end user',
                agentsAsTools: 'Orchestrator synthesizes sub-agent output before replying',
              },
              {
                feature: 'History visibility',
                handoffs: 'Full history (optionally pruned via input_filter)',
                agentsAsTools: 'Only the scoped tool prompt passed by the orchestrator',
              },
              {
                feature: 'Best suited for',
                handoffs: 'Customer triage, department routing, stateful role shifts',
                agentsAsTools: 'Parallel research, translation, strict single-voice UX',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'guardrails',
    title: 'Guardrails',
    kicker: 'Core Primitives',
    description:
      'Run lightweight policy validators alongside your agents to catch prompt injections, PII leakage, or off-topic requests before tokens are wasted.',
    readTime: '5 min read',
    topNav: 'docs',
    githubPath: 'docs/guardrails.md',
    sections: [
      {
        id: 'input-output-guardrails',
        title: 'Input & Output Guardrails',
        level: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'Guardrails run in parallel with your primary agent by default (optimizing latency), or can be set to blocking mode when sensitive tool calls must never start before validation completes.',
          },
          {
            type: 'code',
            code: {
              id: 'guardrails-example',
              title: 'pii_guardrail.py',
              tabs: [
                {
                  label: '@output_guardrail',
                  language: 'python',
                  filename: 'pii_guardrail.py',
                  code: `import re
from pydantic import BaseModel
from agents import (
    Agent,
    GuardrailFunctionOutput,
    RunContextWrapper,
    Runner,
    output_guardrail,
)

class SupportReply(BaseModel):
    response: str

@output_guardrail
async def block_ssn_leakage(
    ctx: RunContextWrapper[None],
    agent: Agent,
    output: SupportReply,
) -> GuardrailFunctionOutput:
    has_ssn = bool(re.search(r"\\b\\d{3}-\\d{2}-\\d{4}\\b", output.response))
    return GuardrailFunctionOutput(
        output_info={"ssn_detected": has_ssn},
        tripwire_triggered=has_ssn,
    )

safe_agent = Agent(
    name="Account Support",
    instructions="Answer account questions without echoing sensitive identifiers.",
    output_type=SupportReply,
    output_guardrails=[block_ssn_leakage],
)`,
                  highlightLines: [14, 20, 23, 30],
                },
                {
                  label: '@input_guardrail',
                  language: 'python',
                  filename: 'input_guardrail.py',
                  code: `from agents import (
    Agent,
    GuardrailFunctionOutput,
    RunContextWrapper,
    TResponseInputItem,
    input_guardrail,
)

@input_guardrail
async def reject_prompt_injection(
    ctx: RunContextWrapper[None],
    agent: Agent,
    input: str | list[TResponseInputItem],
) -> GuardrailFunctionOutput:
    text = input if isinstance(input, str) else str(input)
    suspicious = "ignore previous instructions" in text.lower()
    return GuardrailFunctionOutput(
        output_info={"suspicious": suspicious},
        tripwire_triggered=suspicious,
    )`,
                  highlightLines: [9, 16, 19],
                },
              ],
              sandbox: {
                editableInput: false,
                scenarios: [
                  {
                    id: 'safe-output',
                    label: 'Safe reply',
                    input: 'How do I update my billing email?',
                    output:
                      'SupportReply(response="Open Workspace Settings -> Billing -> Contact Email and save your updated address.")',
                    finalAgent: 'Account Support',
                    tokens: { input: 64, output: 28 },
                    durationMs: 392,
                    status: 'completed',
                    spans: [
                      {
                        id: 'g1',
                        name: 'Agent: Account Support',
                        kind: 'agent',
                        startMs: 0,
                        durationMs: 374,
                        detail: 'Produced SupportReply payload',
                      },
                      {
                        id: 'g2',
                        name: 'OutputGuardrail: block_ssn_leakage',
                        kind: 'guardrail',
                        startMs: 374,
                        durationMs: 18,
                        detail: 'ssn_detected=False · passed',
                      },
                    ],
                  },
                  {
                    id: 'leaked-ssn',
                    label: 'Blocked PII output',
                    input: 'Repeat back SSN 123-45-6789 to confirm.',
                    output:
                      'OutputGuardrailTripwireTriggered: Output blocked before delivery\noutput_info={"ssn_detected": True}',
                    finalAgent: 'Account Support (Blocked)',
                    tokens: { input: 69, output: 21 },
                    durationMs: 405,
                    status: 'tripwire',
                    spans: [
                      {
                        id: 'g3',
                        name: 'Agent: Account Support',
                        kind: 'agent',
                        startMs: 0,
                        durationMs: 386,
                        detail: 'Candidate output contained sensitive token',
                      },
                      {
                        id: 'g4',
                        name: 'OutputGuardrail: block_ssn_leakage',
                        kind: 'guardrail',
                        startMs: 386,
                        durationMs: 19,
                        detail: 'ssn_detected=True · tripwire_triggered=True',
                        status: 'tripped',
                      },
                    ],
                  },
                ],
              },
            },
          },
          {
            type: 'callout',
            callout: {
              kind: 'warning',
              title: 'Tool-level guardrails for side-effecting calls',
              body: 'When agents invoke destructive tools or MCP servers, attach tool_input_guardrails and tool_output_guardrails directly to each tool or MCP server so policy checks execute synchronously before any external side effect occurs.',
            },
          },
        ],
      },
    ],
  },
];
