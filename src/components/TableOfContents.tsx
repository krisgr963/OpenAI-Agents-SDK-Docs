import React, { useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { DocPage } from '../types/docs';
import { exportPageToMarkdown } from '../data/navigation';

interface TableOfContentsProps {
  page: DocPage;
  activeHeadingId: string;
  onJumpToSection: (id: string) => void;
}

export const TableOfContents: React.FC<TableOfContentsProps> = ({
  page,
  activeHeadingId,
  onJumpToSection,
}) => {
  const [copiedMd, setCopiedMd] = useState(false);

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(exportPageToMarkdown(page));
      setCopiedMd(true);
      window.setTimeout(() => setCopiedMd(false), 1800);
    } catch {
      setCopiedMd(false);
    }
  };

  return (
    <aside className="hidden xl:block w-[224px] shrink-0">
      <div className="sticky top-14 pt-8 pb-8">
        <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-200">
          On this page
        </h3>

        <ul className="mt-3 space-y-2 border-l border-slate-200 dark:border-slate-800">
          {page.sections.map((section) => {
            const active = activeHeadingId === section.id;
            return (
              <li key={section.id}>
                <button
                  type="button"
                  onClick={() => onJumpToSection(section.id)}
                  className={`-ml-px block w-full border-l py-0.5 text-left text-[13px] transition-colors ${
                    section.level === 3 ? 'pl-5' : 'pl-3.5'
                  } ${
                    active
                      ? 'border-teal-600 font-medium text-teal-700 dark:border-teal-400 dark:text-teal-300'
                      : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-900 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-slate-200'
                  }`}
                >
                  {section.title}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-8 space-y-2.5 border-t border-slate-200 pt-5 dark:border-slate-800">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="flex w-full items-center gap-2 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
          >
            {copiedMd ? (
              <>
                <Check className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                <span className="text-teal-700 dark:text-teal-300">Copied Markdown</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy page as Markdown</span>
              </>
            )}
          </button>

          <a
            href={`https://github.com/openai/openai-agents-python/blob/main/${page.githubPath}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>View source on GitHub</span>
          </a>
        </div>
      </div>
    </aside>
  );
};
