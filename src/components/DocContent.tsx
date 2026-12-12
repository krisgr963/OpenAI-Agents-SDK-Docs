import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Info,
  Lightbulb,
} from 'lucide-react';
import { motion } from 'motion/react';
import { DocBlock, DocPage } from '../types/docs';
import { getAdjacentPages } from '../data/navigation';
import { InteractiveCodeBlock } from './InteractiveCodeBlock';
import {
  AgentLoopDiagram,
  HandoffFlowDiagram,
  TracingWaterfallDiagram,
} from './ArchitectureDiagrams';
import { ApiExplorer } from './ApiExplorer';

interface DocContentProps {
  page: DocPage;
  onNavigate: (slug: string) => void;
  onJumpToSection: (id: string) => void;
}

function renderInlineCode(text: string): React.ReactNode {
  // Highlight inline SDK identifiers wrapped in backticks or matching known code patterns
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.875em] text-slate-900 dark:bg-slate-800/80 dark:text-teal-300"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const DocContent: React.FC<DocContentProps> = ({
  page,
  onNavigate,
  onJumpToSection,
}) => {
  const { prev, next } = getAdjacentPages(page.slug);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  const renderBlock = (block: DocBlock, idx: number) => {
    switch (block.type) {
      case 'paragraph':
        return (
          <p
            key={idx}
            className="my-4 max-w-[70ch] text-[15.5px] leading-[1.72] text-slate-700 dark:text-slate-300"
          >
            {renderInlineCode(block.text ?? '')}
          </p>
        );

      case 'list':
        return (
          <ul
            key={idx}
            className="my-5 max-w-[70ch] space-y-2.5 pl-5 list-disc marker:text-teal-600 dark:marker:text-teal-400 text-[15.5px] leading-[1.68] text-slate-700 dark:text-slate-300"
          >
            {(block.items ?? []).map((item, i) => (
              <li key={i} className="pl-1">
                {item.lead && (
                  <strong className="font-semibold text-slate-950 dark:text-white">
                    {item.lead}{' '}
                  </strong>
                )}
                {renderInlineCode(item.text)}
              </li>
            ))}
          </ul>
        );

      case 'code':
        return block.code ? (
          <InteractiveCodeBlock key={block.code.id} data={block.code} />
        ) : null;

      case 'callout': {
        if (!block.callout) return null;
        const { kind, title, body } = block.callout;
        const Icon =
          kind === 'warning' ? AlertTriangle : kind === 'tip' ? Lightbulb : Info;
        const containerStyle =
          kind === 'warning'
            ? 'border-amber-200 bg-amber-50/60 dark:border-amber-900/60 dark:bg-amber-950/20'
            : kind === 'tip'
            ? 'border-teal-200 bg-teal-50/50 dark:border-teal-900/60 dark:bg-teal-950/20'
            : 'border-slate-200 bg-slate-50/80 dark:border-slate-800 dark:bg-[#0D1119]';
        const iconStyle =
          kind === 'warning'
            ? 'text-amber-600 dark:text-amber-400'
            : kind === 'tip'
            ? 'text-teal-600 dark:text-teal-400'
            : 'text-sky-600 dark:text-sky-400';

        return (
          <div
            key={idx}
            className={`my-6 flex gap-3.5 rounded-xl border p-4 sm:p-5 ${containerStyle}`}
          >
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconStyle}`} />
            <div className="min-w-0 space-y-1">
              <div className="text-sm font-semibold text-slate-950 dark:text-white">
                {title}
              </div>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {body}
              </p>
            </div>
          </div>
        );
      }

      case 'table': {
        if (!block.table) return null;
        return (
          <div
            key={idx}
            className="my-6 overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D1119]"
          >
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/90 dark:border-slate-800 dark:bg-[#111622]">
                  {block.table.headers.map((header) => (
                    <th
                      key={header}
                      className="px-4 py-3 text-xs font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {block.table.rows.map((row) => (
                  <tr
                    key={row.name}
                    className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-xs font-medium text-slate-950 dark:text-white whitespace-nowrap">
                      {row.name}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-teal-700 dark:text-teal-300 whitespace-nowrap">
                      {row.type}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {row.defaultVal}
                    </td>
                    <td className="px-4 py-3 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-400">
                      {row.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }

      case 'comparison': {
        if (!block.comparison) return null;
        return (
          <div
            key={idx}
            className="my-6 overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D1119]"
          >
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/90 dark:border-slate-800 dark:bg-[#111622]">
                  <th className="px-4 py-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Dimension
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-teal-700 dark:text-teal-300">
                    Handoffs
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Agents as Tools
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {block.comparison.map((row) => (
                  <tr key={row.feature}>
                    <td className="px-4 py-3 text-xs font-semibold text-slate-950 dark:text-white whitespace-nowrap">
                      {row.feature}
                    </td>
                    <td className="px-4 py-3 text-[13.5px] text-slate-700 dark:text-slate-300">
                      {row.handoffs}
                    </td>
                    <td className="px-4 py-3 text-[13.5px] text-slate-600 dark:text-slate-400">
                      {row.agentsAsTools}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }

      case 'diagram':
        if (block.diagram === 'agent-loop') return <AgentLoopDiagram key={idx} />;
        if (block.diagram === 'handoff-flow') return <HandoffFlowDiagram key={idx} />;
        if (block.diagram === 'tracing-waterfall')
          return <TracingWaterfallDiagram key={idx} />;
        return null;

      case 'api-explorer':
        return <ApiExplorer key={idx} onNavigate={onNavigate} />;

      case 'cards':
        return (
          <div key={idx} className="my-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {(block.cards ?? []).map((card) => (
              <button
                key={card.title}
                type="button"
                onClick={() => onNavigate(card.targetSlug)}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left hover:border-teal-600/60 hover:bg-slate-50/50 dark:border-slate-800 dark:bg-[#0D1119] dark:hover:border-teal-400/50 dark:hover:bg-[#111622] transition-colors focus-visible:outline-2 focus-visible:outline-teal-500"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-slate-950 group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300 transition-colors">
                      {card.title}
                    </h3>
                    <ArrowRight className="h-4 w-4 text-slate-400 group-hover:translate-x-0.5 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-transform shrink-0" />
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {card.description}
                  </p>
                </div>
                <div className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                  {card.meta}
                </div>
              </button>
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <motion.article
      key={page.slug}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-12 lg:py-10"
    >
      <div className="mx-auto max-w-[780px]">
        {/* Mobile Collapsible Table of Contents */}
        {page.sections.length > 1 && (
          <div className="mb-6 xl:hidden">
            <button
              type="button"
              onClick={() => setMobileTocOpen((v) => !v)}
              className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50/80 px-4 py-2.5 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-[#0D1119] dark:text-slate-300"
            >
              <span>On this page</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${
                  mobileTocOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {mobileTocOpen && (
              <ul className="mt-1.5 space-y-1 rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-[#0D1119]">
                {page.sections.map((section) => (
                  <li key={section.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToSection(section.id);
                        setMobileTocOpen(false);
                      }}
                      className="block w-full rounded-md px-3 py-2 text-left text-xs text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                    >
                      {section.title}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Editorial Page Header (Zero-Pill Metadata) */}
        <header className="border-b border-slate-200 pb-7 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-teal-700 dark:text-teal-400">
            <span>{page.kicker}</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span className="text-slate-500 dark:text-slate-400 font-normal">
              {page.readTime}
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span className="font-mono text-slate-500 dark:text-slate-400 font-normal">
              openai-agents
            </span>
          </div>

          <h1 className="mt-3 text-[clamp(1.85rem,3.4vw,2.65rem)] font-bold leading-[1.15] tracking-tight text-slate-950 dark:text-white">
            {page.title}
          </h1>

          <p className="mt-3.5 max-w-[68ch] text-base leading-[1.68] text-slate-600 dark:text-slate-400">
            {page.description}
          </p>
        </header>

        {/* Sections */}
        <div className="mt-8 space-y-12">
          {page.sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-20">
              {section.level === 2 ? (
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                  {section.title}
                </h2>
              ) : (
                <h3 className="text-lg font-semibold tracking-tight text-slate-950 dark:text-white">
                  {section.title}
                </h3>
              )}
              <div className="mt-3">
                {section.blocks.map((block, i) => renderBlock(block, i))}
              </div>
            </section>
          ))}
        </div>

        {/* Previous / Next Pagination */}
        <nav
          aria-label="Documentation pagination"
          className="mt-14 grid grid-cols-1 gap-4 border-t border-slate-200 pt-8 sm:grid-cols-2 dark:border-slate-800"
        >
          {prev ? (
            <button
              type="button"
              onClick={() => onNavigate(prev.slug)}
              className="group flex flex-col items-start rounded-xl border border-slate-200 p-4 text-left hover:border-teal-600/60 hover:bg-slate-50/70 dark:border-slate-800 dark:hover:border-teal-400/50 dark:hover:bg-[#0D1119] transition-colors"
            >
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
                Previous
              </span>
              <span className="mt-1 text-sm font-semibold text-slate-950 group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300">
                {prev.title}
              </span>
            </button>
          ) : (
            <div />
          )}

          {next && (
            <button
              type="button"
              onClick={() => onNavigate(next.slug)}
              className="group flex flex-col items-end rounded-xl border border-slate-200 p-4 text-right hover:border-teal-600/60 hover:bg-slate-50/70 dark:border-slate-800 dark:hover:border-teal-400/50 dark:hover:bg-[#0D1119] transition-colors"
            >
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                Next
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
              </span>
              <span className="mt-1 text-sm font-semibold text-slate-950 group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300">
                {next.title}
              </span>
            </button>
          )}
        </nav>

        {/* Quiet Editorial Footer */}
        <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 pb-8 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span>OpenAI Agents SDK · Python Documentation</span>
          <div className="flex items-center gap-4">
            <a
              href="https://openai.github.io/openai-agents-python/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
            >
              Official Docs
            </a>
            <a
              href="https://github.com/openai/openai-agents-python"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
            >
              GitHub
            </a>
            <a
              href="https://pypi.org/project/openai-agents/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
            >
              PyPI
            </a>
          </div>
        </footer>
      </div>
    </motion.article>
  );
};
