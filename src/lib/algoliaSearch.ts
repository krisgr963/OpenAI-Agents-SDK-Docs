import { ALL_DOC_PAGES } from '../data/navigation';
import { API_SYMBOLS } from '../data/docsAdvanced';

export type SearchCategory = 'all' | 'guide' | 'code' | 'api';

export interface SearchDocument {
  id: string;
  slug: string;
  anchor?: string;
  category: Exclude<SearchCategory, 'all'>;
  hierarchy: {
    lvl0: string;
    lvl1: string;
    lvl2?: string;
  };
  title: string;
  snippet: string;
  searchableText: string;
}

export interface SearchResult extends SearchDocument {
  score: number;
  matchedTerms: string[];
}

const ALGOLIA_APP_ID = import.meta.env.VITE_ALGOLIA_APP_ID as string | undefined;
const ALGOLIA_SEARCH_KEY = import.meta.env.VITE_ALGOLIA_SEARCH_KEY as string | undefined;
const ALGOLIA_INDEX_NAME =
  (import.meta.env.VITE_ALGOLIA_INDEX_NAME as string | undefined) || 'openai_agents_python';

export const isAlgoliaRemoteConfigured = Boolean(ALGOLIA_APP_ID && ALGOLIA_SEARCH_KEY);

// Build local inverted-ready DocSearch corpus once
const LOCAL_INDEX: SearchDocument[] = (() => {
  const docs: SearchDocument[] = [];

  for (const page of ALL_DOC_PAGES) {
    docs.push({
      id: `page:${page.slug}`,
      slug: page.slug,
      category: page.topNav === 'reference' ? 'api' : 'guide',
      hierarchy: {
        lvl0: page.kicker,
        lvl1: page.title,
      },
      title: page.title,
      snippet: page.description,
      searchableText: `${page.kicker} ${page.title} ${page.description}`.toLowerCase(),
    });

    for (const section of page.sections) {
      const textParts: string[] = [];
      for (const block of section.blocks) {
        if (block.text) textParts.push(block.text);
        if (block.items) {
          block.items.forEach((it) => textParts.push(`${it.lead ?? ''} ${it.text}`));
        }
        if (block.callout) {
          textParts.push(`${block.callout.title} ${block.callout.body}`);
        }
        if (block.code) {
          for (const tab of block.code.tabs) {
            docs.push({
              id: `code:${page.slug}:${section.id}:${tab.label}`,
              slug: page.slug,
              anchor: section.id,
              category: 'code',
              hierarchy: {
                lvl0: page.kicker,
                lvl1: page.title,
                lvl2: `${section.title} (${tab.label})`,
              },
              title: tab.filename ?? `${section.title} — ${tab.label}`,
              snippet: tab.code.split('\n').slice(0, 3).join(' ').slice(0, 140),
              searchableText: `${page.title} ${section.title} ${tab.label} ${tab.code}`.toLowerCase(),
            });
          }
        }
      }

      const combined = textParts.join(' ').trim();
      docs.push({
        id: `sec:${page.slug}:${section.id}`,
        slug: page.slug,
        anchor: section.id,
        category: 'guide',
        hierarchy: {
          lvl0: page.kicker,
          lvl1: page.title,
          lvl2: section.title,
        },
        title: section.title,
        snippet: combined.slice(0, 150) || page.description,
        searchableText: `${page.kicker} ${page.title} ${section.title} ${combined}`.toLowerCase(),
      });
    }
  }

  for (const sym of API_SYMBOLS) {
    docs.push({
      id: `api:${sym.name}`,
      slug: 'api-reference',
      anchor: 'symbol-index',
      category: 'api',
      hierarchy: {
        lvl0: 'API Reference',
        lvl1: sym.module,
        lvl2: sym.name,
      },
      title: sym.name,
      snippet: `${sym.summary} — ${sym.signature}`,
      searchableText: `${sym.name} ${sym.module} ${sym.kind} ${sym.summary} ${sym.signature}`.toLowerCase(),
    });
  }

  return docs;
})();

function levenshteinWithinOne(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a === b) return true;
  let diffs = 0;
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
    } else {
      diffs++;
      if (diffs > 1) return false;
      if (a.length > b.length) i++;
      else if (b.length > a.length) j++;
      else {
        i++;
        j++;
      }
    }
  }
  return diffs <= 1;
}

export function searchLocalIndex(query: string, category: SearchCategory = 'all'): SearchResult[] {
  const cleaned = query.trim().toLowerCase();
  if (!cleaned) return [];

  const terms = cleaned.split(/\s+/).filter(Boolean);
  const scored: SearchResult[] = [];

  for (const doc of LOCAL_INDEX) {
    if (category !== 'all' && doc.category !== category) continue;

    let score = 0;
    const titleLower = doc.title.toLowerCase();
    const matchedTerms: string[] = [];

    for (const term of terms) {
      if (titleLower === term) {
        score += 120;
        matchedTerms.push(term);
      } else if (titleLower.includes(term)) {
        score += 65;
        matchedTerms.push(term);
      } else if (doc.searchableText.includes(term)) {
        score += 28;
        matchedTerms.push(term);
      } else if (term.length >= 4) {
        // Typo-tolerant prefix/edit-distance-1 check against words in title
        const words = titleLower.split(/[^a-z0-9_]+/);
        if (words.some((w) => w.length >= 4 && levenshteinWithinOne(term, w))) {
          score += 22;
          matchedTerms.push(term);
        }
      }
    }

    if (score > 0 && matchedTerms.length === terms.length) {
      if (doc.id.startsWith('page:')) score += 18;
      if (doc.id.startsWith('api:')) score += 12;
      scored.push({ ...doc, score, matchedTerms });
    }
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, 14);
}

interface AlgoliaHit {
  objectID: string;
  url?: string;
  slug?: string;
  anchor?: string;
  content?: string;
  hierarchy?: {
    lvl0?: string;
    lvl1?: string;
    lvl2?: string;
  };
}

export async function queryAlgoliaOrLocal(
  query: string,
  category: SearchCategory = 'all',
  signal?: AbortSignal
): Promise<{ hits: SearchResult[]; provider: 'algolia' | 'local' }> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { hits: [], provider: isAlgoliaRemoteConfigured ? 'algolia' : 'local' };
  }

  if (isAlgoliaRemoteConfigured && ALGOLIA_APP_ID && ALGOLIA_SEARCH_KEY) {
    try {
      const response = await fetch(
        `https://${ALGOLIA_APP_ID}-dsn.algolia.net/1/indexes/${encodeURIComponent(
          ALGOLIA_INDEX_NAME
        )}/query`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Algolia-API-Key': ALGOLIA_SEARCH_KEY,
            'X-Algolia-Application-Id': ALGOLIA_APP_ID,
          },
          body: JSON.stringify({
            query: trimmed,
            hitsPerPage: 12,
          }),
          signal,
        }
      );

      if (response.ok) {
        const data = (await response.json()) as { hits?: AlgoliaHit[] };
        const mapped: SearchResult[] = (data.hits ?? []).map((hit, idx) => ({
          id: hit.objectID || `algolia-${idx}`,
          slug: hit.slug || 'overview',
          anchor: hit.anchor,
          category: 'guide',
          hierarchy: {
            lvl0: hit.hierarchy?.lvl0 || 'Documentation',
            lvl1: hit.hierarchy?.lvl1 || 'OpenAI Agents SDK',
            lvl2: hit.hierarchy?.lvl2,
          },
          title: hit.hierarchy?.lvl2 || hit.hierarchy?.lvl1 || 'Result',
          snippet: hit.content || '',
          searchableText: '',
          score: 100 - idx,
          matchedTerms: trimmed.toLowerCase().split(/\s+/),
        }));

        if (mapped.length > 0) {
          return { hits: mapped, provider: 'algolia' };
        }
      }
    } catch {
      // Fallback transparently to local DocSearch index on network or abort error
    }
  }

  return {
    hits: searchLocalIndex(trimmed, category),
    provider: 'local',
  };
}
