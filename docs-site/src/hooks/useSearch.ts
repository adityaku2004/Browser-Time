import { useMemo } from 'react';
import { ALL_DOCS } from '@docs/index';
import { DocBlock, DocPage } from '@docs/types';

export interface SearchHit {
  slug: string;
  title: string;
  section: string;
  description: string;
  snippet: string;
  score: number;
}

function extractBlockStrings(block: DocBlock): string[] {
  switch (block.type) {
    case 'heading':
    case 'paragraph':
      return [block.text];
    case 'list':
      return block.items;
    case 'code':
      return [block.filename || '', block.code];
    case 'callout':
      return [block.title, block.text];
    case 'table':
      return [...block.headers, ...block.rows.flat()];
    case 'steps':
      return block.items.flatMap((step) => [step.title, step.detail, step.code || '']);
    case 'screenshot':
      return [block.caption, block.alt];
    case 'faq':
      return block.items.flatMap((item) => [item.question, item.answer]);
    case 'diagram':
      return [block.caption];
  }
}

function buildSnippet(corpus: string, query: string, fallback: string): string {
  const lowerCorpus = corpus.toLowerCase();
  const idx = lowerCorpus.indexOf(query);
  if (idx === -1) return fallback;

  const start = Math.max(0, idx - 42);
  const end = Math.min(corpus.length, idx + query.length + 78);
  const prefix = start > 0 ? '...' : '';
  const suffix = end < corpus.length ? '...' : '';
  return `${prefix}${corpus.slice(start, end).trim()}${suffix}`;
}

export function useSearch(query: string): SearchHit[] {
  const indexedDocs = useMemo(
    () =>
      ALL_DOCS.map((doc: DocPage) => {
        const blockTexts = doc.blocks.flatMap(extractBlockStrings);
        const headings = doc.blocks
          .filter((b): b is Extract<DocBlock, { type: 'heading' }> => b.type === 'heading')
          .map((b) => b.text);
        return {
          doc,
          headingsJoined: headings.join(' '),
          corpus: blockTexts.join(' '),
        };
      }),
    []
  );

  return useMemo(() => {
    const cleanQuery = query.trim().toLowerCase();
    if (!cleanQuery) {
      return indexedDocs.slice(0, 6).map(({ doc }) => ({
        slug: doc.slug,
        title: doc.title,
        section: doc.section,
        description: doc.description,
        snippet: doc.description,
        score: 0,
      }));
    }

    const terms = cleanQuery.split(/\s+/).filter(Boolean);
    const hits: SearchHit[] = [];

    for (const item of indexedDocs) {
      const titleLower = item.doc.title.toLowerCase();
      const sectionLower = item.doc.section.toLowerCase();
      const descLower = item.doc.description.toLowerCase();
      const headingsLower = item.headingsJoined.toLowerCase();
      const corpusLower = item.corpus.toLowerCase();

      const combined = `${titleLower} ${sectionLower} ${descLower} ${headingsLower} ${corpusLower}`;
      const matchesAll = terms.every((term) => combined.includes(term));
      if (!matchesAll) continue;

      let score = 0;
      for (const term of terms) {
        if (titleLower.includes(term)) score += 10;
        if (headingsLower.includes(term)) score += 6;
        if (descLower.includes(term)) score += 4;
        if (sectionLower.includes(term)) score += 3;
        if (corpusLower.includes(term)) score += 1;
      }

      hits.push({
        slug: item.doc.slug,
        title: item.doc.title,
        section: item.doc.section,
        description: item.doc.description,
        snippet: buildSnippet(item.corpus, terms[0], item.doc.description),
        score,
      });
    }

    return hits.sort((a, b) => b.score - a.score).slice(0, 12);
  }, [indexedDocs, query]);
}
