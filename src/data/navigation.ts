import { DocPage, SidebarGroup } from '../types/docs';
import { CORE_DOC_PAGES } from './docsCore';
import { ADVANCED_DOC_PAGES } from './docsAdvanced';

export const ALL_DOC_PAGES: DocPage[] = [...CORE_DOC_PAGES, ...ADVANCED_DOC_PAGES];

export const DOC_MAP: Record<string, DocPage> = Object.fromEntries(
  ALL_DOC_PAGES.map((page) => [page.slug, page])
);

export const SIDEBAR_GROUPS: SidebarGroup[] = [
  {
    title: 'Getting Started',
    topNav: 'docs',
    slugs: ['overview', 'quickstart'],
  },
  {
    title: 'Core Primitives',
    topNav: 'docs',
    slugs: ['agents', 'running-agents', 'tools', 'handoffs', 'guardrails'],
  },
  {
    title: 'Advanced Guides',
    topNav: 'guides',
    slugs: ['streaming', 'context-sessions', 'tracing', 'mcp', 'models', 'voice-realtime'],
  },
  {
    title: 'Examples & Patterns',
    topNav: 'examples',
    slugs: ['orchestration'],
  },
  {
    title: 'API Reference',
    topNav: 'reference',
    slugs: ['api-reference'],
  },
];

export function getDocPage(slug: string): DocPage {
  return DOC_MAP[slug] ?? ALL_DOC_PAGES[0];
}

export function getAdjacentPages(slug: string): { prev: DocPage | null; next: DocPage | null } {
  const index = ALL_DOC_PAGES.findIndex((p) => p.slug === slug);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? ALL_DOC_PAGES[index - 1] : null,
    next: index < ALL_DOC_PAGES.length - 1 ? ALL_DOC_PAGES[index + 1] : null,
  };
}

export function exportPageToMarkdown(page: DocPage): string {
  const lines: string[] = [
    `# ${page.title}`,
    '',
    `> ${page.description}`,
    '',
  ];

  for (const section of page.sections) {
    lines.push(`${section.level === 2 ? '##' : '###'} ${section.title}`, '');
    for (const block of section.blocks) {
      if (block.type === 'paragraph' && block.text) {
        lines.push(block.text, '');
      } else if (block.type === 'list' && block.items) {
        for (const item of block.items) {
          lines.push(`- ${item.lead ? `**${item.lead}** ` : ''}${item.text}`);
        }
        lines.push('');
      } else if (block.type === 'code' && block.code) {
        const primary = block.code.tabs[0];
        if (primary) {
          lines.push(`\`\`\`${primary.language}`, primary.code, '```', '');
        }
      } else if (block.type === 'callout' && block.callout) {
        lines.push(`> **${block.callout.title}**: ${block.callout.body}`, '');
      }
    }
  }
  return lines.join('\n');
}
