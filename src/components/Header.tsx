import React from 'react';
import { Menu, Moon, Search, Sun } from 'lucide-react';
import { TopNavSection } from '../types/docs';

interface HeaderProps {
  activeTopNav: TopNavSection;
  onSelectTopNav: (section: TopNavSection) => void;
  onOpenSearch: () => void;
  onOpenMobileMenu: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const NAV_ITEMS: { id: TopNavSection; label: string }[] = [
  { id: 'docs', label: 'Documentation' },
  { id: 'guides', label: 'Guides' },
  { id: 'examples', label: 'Examples' },
  { id: 'reference', label: 'API Reference' },
  { id: 'presentation', label: 'Slides & Video' },
];

export const Header: React.FC<HeaderProps> = ({
  activeTopNav,
  onSelectTopNav,
  onOpenSearch,
  onOpenMobileMenu,
  theme,
  onToggleTheme,
}) => {
  return (
    <header className="print:hidden sticky top-0 z-40 h-14 w-full border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-[#090C12]/90">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8 lg:px-8">
        {/* Zone 1: Mobile menu button + Single-line Brand Wordmark */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open documentation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-950 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white transition-colors"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => onSelectTopNav('docs')}
            className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-teal-500 rounded-md whitespace-nowrap shrink-0"
          >
            <svg
              className="h-5 w-5 text-teal-600 dark:text-teal-400 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 3v18" />
              <path d="M3.6 9h16.8" />
              <path d="M3.6 15h16.8" />
            </svg>
            <span className="font-display text-[15px] font-bold tracking-tight text-slate-950 dark:text-white whitespace-nowrap shrink-0">
              OpenAI Agents SDK
            </span>
          </button>
        </div>

        {/* Zone 2: 4 Clean Single-Line Nav Links */}
        <nav
          aria-label="Primary sections"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = item.id === activeTopNav;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTopNav(item.id)}
                className={`relative py-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-teal-500 ${
                  isActive
                    ? 'text-slate-950 dark:text-white'
                    : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute right-0 bottom-0 left-0 h-0.5 bg-teal-600 dark:bg-teal-400" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Search Action + Theme Switch */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search documentation"
            className="inline-flex h-9 items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-500 hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:bg-[#0F141D] dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-slate-200 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-teal-500"
          >
            <Search className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
            <span className="hidden sm:inline">Search docs...</span>
            <kbd className="hidden sm:inline-block rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500 dark:border-slate-700 dark:bg-[#090C12] dark:text-slate-400">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-950 dark:border-slate-800 dark:bg-[#0F141D] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-teal-500"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
