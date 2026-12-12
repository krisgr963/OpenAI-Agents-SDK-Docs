import React, { useEffect, useRef, useState } from 'react';
import {
  Clock,
  Code2,
  CornerDownLeft,
  FileText,
  Hash,
  Search,
  Terminal,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  queryAlgoliaOrLocal,
  SearchCategory,
  SearchResult,
} from '../lib/algoliaSearch';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (slug: string, anchor?: string) => void;
}

interface RecentSearchItem {
  query: string;
  slug: string;
  anchor?: string;
  title: string;
}

const RECENT_STORAGE_KEY = 'agents-docs-recent-searches';

const QUICK_SUGGESTIONS = [
  { label: 'Quickstart', query: 'quickstart', slug: 'quickstart' },
  { label: 'Handoffs', query: 'handoff', slug: 'handoffs' },
  { label: '@function_tool', query: 'function_tool', slug: 'tools' },
  { label: 'Input Guardrails', query: 'guardrail', slug: 'guardrails' },
  { label: 'Runner.run_streamed', query: 'streamed', slug: 'streaming' },
  { label: 'MCP Servers', query: 'MCPServerStdio', slug: 'mcp' },
];

function highlightMatches(text: string, terms: string[]): React.ReactNode {
  if (!terms.length) return text;
  const escaped = terms
    .filter((t) => t.length > 0)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!escaped.length) return text;

  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);
  return parts.map((part, i) =>
    regex.test(part) ? (
      <mark
        key={i}
        className="rounded-xs bg-teal-500/20 px-0.5 text-teal-900 dark:bg-teal-400/25 dark:text-teal-200"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  );
}

export const SearchModal: React.FC<SearchModalProps> = ({ open, onClose, onSelect }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<SearchCategory>('all');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [provider, setProvider] = useState<'algolia' | 'local'>('local');
  const [recentSearches, setRecentSearches] = useState<RecentSearchItem[]>(() => {
    try {
      const raw = localStorage.getItem(RECENT_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as RecentSearchItem[]) : [];
    } catch {
      return [];
    }
  });

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery('');
      setResults([]);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    let active = true;

    queryAlgoliaOrLocal(query, category, controller.signal).then((res) => {
      if (!active) return;
      setResults(res.hits);
      setProvider(res.provider);
      setSelectedIndex(0);
    });

    return () => {
      active = false;
      controller.abort();
    };
  }, [query, category, open]);

  const saveRecent = (item: RecentSearchItem) => {
    const next = [
      item,
      ...recentSearches.filter((r) => !(r.slug === item.slug && r.title === item.title)),
    ].slice(0, 5);
    setRecentSearches(next);
    try {
      localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const removeRecent = (title: string) => {
    const next = recentSearches.filter((r) => r.title !== title);
    setRecentSearches(next);
    try {
      localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleChooseResult = (hit: SearchResult) => {
    saveRecent({
      query: query.trim() || hit.title,
      slug: hit.slug,
      anchor: hit.anchor,
      title: hit.title,
    });
    onSelect(hit.slug, hit.anchor);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (results.length > 0) {
        setSelectedIndex((prev) => (prev + 1) % results.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (results.length > 0) {
        setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
      }
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      handleChooseResult(results[selectedIndex]);
    }
  };

  const renderCategoryIcon = (cat: SearchResult['category']) => {
    switch (cat) {
      case 'code':
        return <Code2 className="h-4 w-4 text-teal-600 dark:text-teal-400 shrink-0" />;
      case 'api':
        return <Terminal className="h-4 w-4 text-sky-600 dark:text-sky-400 shrink-0" />;
      default:
        return <FileText className="h-4 w-4 text-slate-400 dark:text-slate-500 shrink-0" />;
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:pt-[10vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Search documentation"
          onKeyDown={handleKeyDown}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
          />

          {/* Modal Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0D1119]"
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
              <Search className="h-5 w-5 text-teal-600 dark:text-teal-400 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search OpenAI Agents SDK docs, code, or API symbols..."
                className="w-full bg-transparent text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-slate-500"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search query"
                  className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-slate-200 px-2 py-0.5 font-mono text-[11px] text-slate-500 hover:text-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
              >
                ESC
              </button>
            </div>

            {/* Category Filter Bar */}
            <div className="flex items-center gap-1 border-b border-slate-100 bg-slate-50/70 px-4 py-2 dark:border-slate-800/80 dark:bg-[#0B0F17]">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'guide', label: 'Guides' },
                  { id: 'code', label: 'Code Examples' },
                  { id: 'api', label: 'API Reference' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    category === tab.id
                      ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-800 dark:text-white'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Results Body */}
            <div className="docs-scroll max-h-[58vh] overflow-y-auto p-3">
              {!query.trim() ? (
                <div className="space-y-5 p-2">
                  {recentSearches.length > 0 && (
                    <div>
                      <div className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                        Recent searches
                      </div>
                      <div className="space-y-1">
                        {recentSearches.map((item) => (
                          <div
                            key={`${item.slug}-${item.title}`}
                            className="flex items-center justify-between rounded-lg px-2.5 py-2 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                onSelect(item.slug, item.anchor);
                                onClose();
                              }}
                              className="flex flex-1 items-center gap-2.5 text-left text-sm text-slate-700 dark:text-slate-200"
                            >
                              <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                              <span className="truncate">{item.title}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => removeRecent(item.title)}
                              aria-label={`Remove ${item.title} from recent searches`}
                              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                      Popular topics
                    </div>
                    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {QUICK_SUGGESTIONS.map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => {
                            onSelect(item.slug);
                            onClose();
                          }}
                          className="flex items-center justify-between rounded-lg border border-slate-200/80 px-3 py-2.5 text-left text-sm text-slate-700 hover:border-teal-500/60 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:border-teal-400/50 dark:hover:bg-[#111622] transition-colors"
                        >
                          <span className="flex items-center gap-2 font-medium">
                            <Hash className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                            {item.label}
                          </span>
                          <CornerDownLeft className="h-3.5 w-3.5 text-slate-400" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : results.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    No results for &quot;{query}&quot;
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Try searching for Agent, Runner, handoffs, guardrails, tracing, or MCP.
                  </p>
                </div>
              ) : (
                <ul className="space-y-1" role="listbox">
                  {results.map((hit, idx) => {
                    const isSelected = idx === selectedIndex;
                    return (
                      <li key={hit.id} role="option" aria-selected={isSelected}>
                        <button
                          type="button"
                          onMouseEnter={() => setSelectedIndex(idx)}
                          onClick={() => handleChooseResult(hit)}
                          className={`flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                            isSelected
                              ? 'bg-teal-500/[0.10] dark:bg-teal-400/[0.12]'
                              : 'hover:bg-slate-100 dark:hover:bg-slate-800/60'
                          }`}
                        >
                          <div className="mt-0.5">{renderCategoryIcon(hit.category)}</div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                              <span>{hit.hierarchy.lvl0}</span>
                              <span aria-hidden="true">/</span>
                              <span>{hit.hierarchy.lvl1}</span>
                            </div>
                            <div className="mt-0.5 text-sm font-medium text-slate-950 dark:text-white truncate">
                              {highlightMatches(hit.title, hit.matchedTerms)}
                            </div>
                            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-1">
                              {highlightMatches(hit.snippet, hit.matchedTerms)}
                            </p>
                          </div>
                          {isSelected && (
                            <CornerDownLeft className="mt-1 h-4 w-4 text-teal-600 dark:text-teal-400 shrink-0" />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/80 px-4 py-2.5 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-[#0B0F17] dark:text-slate-400">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono dark:border-slate-700 dark:bg-slate-900">
                    ↑↓
                  </kbd>
                  Navigate
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono dark:border-slate-700 dark:bg-slate-900">
                    ↵
                  </kbd>
                  Open
                </span>
              </div>

              <div className="flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300">
                <span>
                  {provider === 'algolia' ? 'Live index' : 'Instant DocSearch'} · Powered by
                </span>
                <svg
                  className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 2a10 10 0 1 0 10 10A10.011 10.011 0 0 0 12 2Zm4.7 13.8-3.8-2.2a1 1 0 0 1-.5-.87V7.5a1 1 0 0 1 2 0v4.65l3.3 1.91a1 1 0 0 1-1 1.74Z" />
                </svg>
                <span>Algolia</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
