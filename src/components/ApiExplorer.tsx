import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import { API_SYMBOLS } from '../data/docsAdvanced';
import { ApiSymbol } from '../types/docs';

interface ApiExplorerProps {
  onNavigate: (slug: string) => void;
}

const KINDS: ('All' | ApiSymbol['kind'])[] = [
  'All',
  'Class',
  'Function',
  'Decorator',
  'Type',
  'Exception',
];

export const ApiExplorer: React.FC<ApiExplorerProps> = ({ onNavigate }) => {
  const [kindFilter, setKindFilter] = useState<'All' | ApiSymbol['kind']>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return API_SYMBOLS.filter((sym) => {
      const matchesKind = kindFilter === 'All' || sym.kind === kindFilter;
      const matchesQuery =
        !q ||
        sym.name.toLowerCase().includes(q) ||
        sym.summary.toLowerCase().includes(q) ||
        sym.module.toLowerCase().includes(q) ||
        sym.signature.toLowerCase().includes(q);
      return matchesKind && matchesQuery;
    });
  }, [kindFilter, query]);

  return (
    <div className="my-6 space-y-5">
      {/* Controls Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1 dark:bg-[#111622]">
          {KINDS.map((kind) => {
            const active = kind === kindFilter;
            return (
              <button
                key={kind}
                type="button"
                onClick={() => setKindFilter(kind)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {kind}
              </button>
            );
          })}
        </div>

        <div className="relative sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter symbols..."
            aria-label="Filter API symbols"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none dark:border-slate-800 dark:bg-[#0D1119] dark:text-slate-100"
          />
        </div>
      </div>

      {/* Results List */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-8 text-center dark:border-slate-800 dark:bg-[#0D1119]">
          <p className="text-sm font-medium text-slate-900 dark:text-white">
            No matching symbols found
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Try clearing your filter or searching for Agent, Runner, handoff, or trace.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setKindFilter('All');
            }}
            className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-slate-200 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#0D1119]">
          {filtered.map((sym) => (
            <div key={sym.name} className="p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h3 className="font-mono text-base font-semibold text-slate-950 dark:text-white">
                    {sym.name}
                  </h3>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {sym.module} · {sym.kind}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(sym.docSlug)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline dark:text-teal-400 whitespace-nowrap shrink-0"
                >
                  Read guide
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{sym.summary}</p>

              <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-xs text-slate-800 dark:border-slate-800 dark:bg-[#090C12] dark:text-slate-200">
                {sym.signature}
              </div>

              {sym.params.length > 0 && (
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {sym.params.map((p) => (
                    <div
                      key={p.name}
                      className="text-xs leading-relaxed text-slate-600 dark:text-slate-400"
                    >
                      <code className="font-medium text-slate-900 dark:text-slate-200">
                        {p.name}
                      </code>{' '}
                      <span className="font-mono text-teal-700 dark:text-teal-400">
                        ({p.type})
                      </span>
                      : {p.desc}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
