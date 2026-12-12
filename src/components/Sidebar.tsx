import React from 'react';
import { ChevronRight, ExternalLink, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { DOC_MAP, SIDEBAR_GROUPS } from '../data/navigation';

interface SidebarProps {
  activeSlug: string;
  onNavigate: (slug: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const SidebarLinks: React.FC<{
  activeSlug: string;
  onNavigate: (slug: string) => void;
}> = ({ activeSlug, onNavigate }) => {
  return (
    <nav aria-label="Documentation navigation" className="space-y-6 pb-8">
      {SIDEBAR_GROUPS.map((group) => (
        <div key={group.title}>
          <h3 className="mb-2 px-3 text-xs font-semibold tracking-tight text-slate-900 dark:text-slate-200">
            {group.title}
          </h3>
          <ul className="space-y-0.5">
            {group.slugs.map((slug) => {
              const page = DOC_MAP[slug];
              if (!page) return null;
              const isActive = slug === activeSlug;

              return (
                <li key={slug}>
                  <button
                    type="button"
                    onClick={() => onNavigate(slug)}
                    className={`group relative flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13.5px] transition-colors focus-visible:outline-2 focus-visible:outline-teal-500 ${
                      isActive
                        ? 'bg-teal-500/[0.10] font-medium text-teal-800 dark:bg-teal-400/[0.12] dark:text-teal-300'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
                    }`}
                  >
                    <span className="truncate">{page.title}</span>
                    {isActive && (
                      <ChevronRight className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
        <h3 className="mb-2 px-3 text-xs font-semibold tracking-tight text-slate-900 dark:text-slate-200">
          Presentation
        </h3>
        <button
          type="button"
          onClick={() => onNavigate('slides')}
          className={`group relative flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13.5px] transition-colors focus-visible:outline-2 focus-visible:outline-teal-500 ${
            activeSlug === 'slides'
              ? 'bg-teal-500/[0.10] font-medium text-teal-800 dark:bg-teal-400/[0.12] dark:text-teal-300'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
          }`}
        >
          <span className="truncate">Slides &amp; Video Deck</span>
          {activeSlug === 'slides' && (
            <ChevronRight className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
          )}
        </button>
      </div>

      <div className="border-t border-slate-200 pt-5 px-3 dark:border-slate-800">
        <a
          href="https://github.com/openai/openai-agents-python"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
        >
          <span>GitHub Repository</span>
          <ExternalLink className="h-3 w-3" />
        </a>
        <p className="mt-1.5 text-[11px] text-slate-400 dark:text-slate-500">
          Python 3.9+ · MIT License
        </p>
      </div>
    </nav>
  );
};

export const Sidebar: React.FC<SidebarProps> = ({
  activeSlug,
  onNavigate,
  mobileOpen,
  onCloseMobile,
}) => {
  const handleMobileNavigate = (slug: string) => {
    onNavigate(slug);
    onCloseMobile();
  };

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="print:hidden hidden lg:block w-[264px] shrink-0 border-r border-slate-200 dark:border-slate-800">
        <div className="docs-scroll sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto px-4 pt-7">
          <SidebarLinks activeSlug={activeSlug} onNavigate={onNavigate} />
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            />

            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="docs-scroll relative z-10 flex h-full w-72 max-w-[85vw] flex-col overflow-y-auto border-r border-slate-200 bg-white px-4 pt-4 dark:border-slate-800 dark:bg-[#090C12]"
            >
              <div className="mb-5 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                <span className="font-display text-sm font-bold text-slate-950 dark:text-white">
                  Documentation
                </span>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close documentation menu"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <SidebarLinks activeSlug={activeSlug} onNavigate={handleMobileNavigate} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
