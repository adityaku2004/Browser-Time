import React, { useEffect, useState } from 'react';
import { DocBlock } from '@docs/types';

interface TableOfContentsProps {
  blocks: DocBlock[];
}

export const TableOfContents: React.FC<TableOfContentsProps> = ({ blocks }) => {
  const headings = blocks.filter(
    (b): b is Extract<DocBlock, { type: 'heading' }> => b.type === 'heading'
  );

  const [activeId, setActiveId] = useState<string>(headings[0]?.id || '');

  useEffect(() => {
    if (headings.length === 0) return;
    setActiveId(headings[0].id);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: '-90px 0px -65% 0px', threshold: 0.1 }
    );

    headings.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;

  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveId(id);
    }
  };

  return (
    <aside
      aria-label="On this page"
      className="hidden xl:block w-56 shrink-0"
    >
      <div className="sticky top-24">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
          On This Page
        </div>
        <ul className="space-y-1.5 border-l border-slate-200 dark:border-slate-800/80 pl-3">
          {headings.map((h) => {
            const isActive = activeId === h.id;
            return (
              <li key={h.id}>
                <button
                  type="button"
                  onClick={() => scrollToHeading(h.id)}
                  className={`block w-full text-left text-xs leading-5 transition-colors cursor-pointer ${
                    h.level === 3 ? 'pl-3' : ''
                  } ${
                    isActive
                      ? 'font-semibold text-sky-600 dark:text-cyan-300'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {h.text}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
};
