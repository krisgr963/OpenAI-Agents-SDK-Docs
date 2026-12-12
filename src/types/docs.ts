export type TopNavSection = 'docs' | 'guides' | 'examples' | 'reference' | 'presentation';

export interface CodeTab {
  label: string;
  language: 'python' | 'bash' | 'json';
  filename?: string;
  code: string;
  highlightLines?: number[];
}

export interface TraceSpan {
  id: string;
  name: string;
  kind: 'agent' | 'llm' | 'tool' | 'handoff' | 'guardrail';
  startMs: number;
  durationMs: number;
  detail: string;
  status?: 'ok' | 'tripped';
}

export interface SandboxScenario {
  id: string;
  label: string;
  input: string;
  streamedChunks?: string[];
  output: string;
  finalAgent: string;
  tokens: {
    input: number;
    output: number;
  };
  durationMs: number;
  status: 'completed' | 'tripwire';
  spans: TraceSpan[];
}

export interface CodeBlockData {
  id: string;
  title?: string;
  tabs: CodeTab[];
  sandbox?: {
    editableInput?: boolean;
    scenarios: SandboxScenario[];
  };
}

export interface CalloutData {
  kind: 'note' | 'tip' | 'warning';
  title: string;
  body: string;
}

export interface ParamRow {
  name: string;
  type: string;
  defaultVal: string;
  description: string;
}

export interface ComparisonRow {
  feature: string;
  handoffs: string;
  agentsAsTools: string;
}

export interface DocBlock {
  type:
    | 'paragraph'
    | 'list'
    | 'code'
    | 'callout'
    | 'table'
    | 'comparison'
    | 'diagram'
    | 'api-explorer'
    | 'cards';
  text?: string;
  items?: { lead?: string; text: string }[];
  code?: CodeBlockData;
  callout?: CalloutData;
  table?: {
    caption?: string;
    headers: string[];
    rows: ParamRow[];
  };
  comparison?: ComparisonRow[];
  diagram?: 'agent-loop' | 'handoff-flow' | 'tracing-waterfall';
  cards?: {
    title: string;
    description: string;
    targetSlug: string;
    meta: string;
  }[];
}

export interface DocSection {
  id: string;
  title: string;
  level: 2 | 3;
  blocks: DocBlock[];
}

export interface DocPage {
  slug: string;
  title: string;
  kicker: string;
  description: string;
  readTime: string;
  topNav: TopNavSection;
  githubPath: string;
  sections: DocSection[];
}

export interface SidebarGroup {
  title: string;
  topNav: TopNavSection;
  slugs: string[];
}

export interface ApiSymbol {
  name: string;
  module: string;
  kind: 'Class' | 'Function' | 'Decorator' | 'Type' | 'Exception';
  signature: string;
  summary: string;
  docSlug: string;
  params: { name: string; type: string; desc: string }[];
}
