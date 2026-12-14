import React from 'react';
import { ArrowLeft, ArrowRight, ChevronRight, Home } from 'lucide-react';
import { getDocBySlug, getPrevNextDocs } from '@docs/index';
import { DocRenderer } from '../components/DocRenderer';
import { TableOfContents } from '../components/TableOfContents';

interface DocPageViewProps {
  slug: string;
  onNavigate: (to: string) => void;
}

export const DocPageView: React.FC<DocPageViewProps> = ({ slug, onNavigate }) => {
  const doc = getDocBySlug(slug);

  if (!doc) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-8 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-8 sm:p-10">
          <div className="font-mono text-xs font-semibold text-sky-600 dark:text-cyan-400">
            404 · PAGE NOT FOUND
          </div>
          <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            Documentation Page Not Found
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            The route <code className="font-mono">{slug}</code> does not match any published documentation page.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:border-sky-500 cursor-pointer"
            >
              Documentation Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/getting-started/introduction')}
              className="rounded-xl bg-sky-600 dark:bg-cyan-400 px-4 py-2 text-sm font-semibold text-white dark:text-slate-950 cursor-pointer"
            >
              Start Reading Guide
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { prev, next } = getPrevNextDocs(doc.slug);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-8 py-8 sm:py-10 flex gap-10 items-start">
      <article className="min-w-0 flex-1 max-w-3xl">
        {/* Breadcrumb Navigation */}
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
        >
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1 hover:text-sky-600 dark:hover:text-cyan-300 transition-colors cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </button>
          <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          <span>{doc.section}</span>
          <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          <span className="font-medium text-slate-900 dark:text-slate-200">
            {doc.title}
          </span>
        </nav>

        {/* Article Header with clean unboxed metadata */}
        <header className="pb-6 mb-6 border-b border-slate-200 dark:border-slate-800/80">
          <div className="font-mono text-xs text-sky-600 dark:text-cyan-400 mb-2">
            {doc.section} · {doc.versionTag} · {doc.readTime}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {doc.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {doc.description}
          </p>
        </header>

        {/* Documentation Body */}
        <DocRenderer blocks={doc.blocks} />

        {/* Previous / Next Navigation */}
        <nav
          aria-label="Documentation pagination"
          className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          {prev ? (
            <button
              type="button"
              onClick={() => onNavigate(prev.slug)}
              className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-4 text-left hover:border-sky-500/60 dark:hover:border-cyan-400/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
                <span>Previous</span>
              </div>
              <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-cyan-300">
                {prev.title}
              </div>
            </button>
          ) : (
            <div />
          )}

          {next ? (
            <button
              type="button"
              onClick={() => onNavigate(next.slug)}
              className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-4 text-right hover:border-sky-500/60 dark:hover:border-cyan-400/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-end gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <span>Next</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
              <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-cyan-300">
                {next.title}
              </div>
            </button>
          ) : (
            <div />
          )}
        </nav>
      </article>

      <TableOfContents blocks={doc.blocks} />
    </div>
  );
};
