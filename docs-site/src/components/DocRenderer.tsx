import React, { useState } from 'react';
import { ChevronDown, Info, ShieldCheck, AlertTriangle } from 'lucide-react';
import { DocBlock } from '@docs/types';
import { CodeBlock } from './CodeBlock';
import { ScreenshotFigure } from './ScreenshotFigure';
import { ArchitectureDiagram } from './ArchitectureDiagram';

interface DocRendererProps {
  blocks: DocBlock[];
}

export const DocRenderer: React.FC<DocRendererProps> = ({ blocks }) => {
  const [openFaq, setOpenFaq] = useState<Record<number, boolean>>({ 0: true });

  const toggleFaq = (idx: number) => {
    setOpenFaq((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="space-y-5 text-[15px] leading-7 text-slate-700 dark:text-slate-300">
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'heading': {
            if (block.level === 2) {
              return (
                <h2
                  key={block.id}
                  id={block.id}
                  className="scroll-mt-24 pt-6 pb-2 border-b border-slate-200 dark:border-slate-800/80 text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
                >
                  {block.text}
                </h2>
              );
            }
            return (
              <h3
                key={block.id}
                id={block.id}
                className="scroll-mt-24 pt-4 text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100"
              >
                {block.text}
              </h3>
            );
          }

          case 'paragraph':
            return (
              <p key={index} className="leading-7 text-slate-700 dark:text-slate-300">
                {block.text}
              </p>
            );

          case 'list': {
            const ListTag = block.ordered ? 'ol' : 'ul';
            return (
              <ListTag
                key={index}
                className={`my-4 space-y-2.5 pl-5 ${
                  block.ordered ? 'list-decimal' : 'list-disc'
                } marker:text-sky-600 dark:marker:text-cyan-400`}
              >
                {block.items.map((item, i) => (
                  <li key={i} className="leading-relaxed">
                    {item}
                  </li>
                ))}
              </ListTag>
            );
          }

          case 'code':
            return (
              <CodeBlock
                key={index}
                code={block.code}
                language={block.language}
                filename={block.filename}
              />
            );

          case 'callout': {
            const styles =
              block.variant === 'security'
                ? 'border-emerald-500/35 bg-emerald-500/8 text-emerald-950 dark:text-emerald-100'
                : block.variant === 'warning'
                ? 'border-amber-500/35 bg-amber-500/8 text-amber-950 dark:text-amber-100'
                : 'border-sky-500/35 bg-sky-500/8 text-slate-900 dark:text-slate-100';

            const Icon =
              block.variant === 'security'
                ? ShieldCheck
                : block.variant === 'warning'
                ? AlertTriangle
                : Info;

            const iconColor =
              block.variant === 'security'
                ? 'text-emerald-600 dark:text-emerald-400'
                : block.variant === 'warning'
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-sky-600 dark:text-cyan-400';

            return (
              <div
                key={index}
                className={`my-5 rounded-xl border p-4 sm:p-5 ${styles}`}
              >
                <div className="flex items-start gap-3">
                  <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${iconColor}`} />
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {block.title}
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {block.text}
                    </p>
                  </div>
                </div>
              </div>
            );
          }

          case 'table':
            return (
              <div
                key={index}
                className="my-5 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B1120]"
              >
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70">
                      {block.headers.map((header) => (
                        <th
                          key={header}
                          className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
                    {block.rows.map((row, rowIndex) => (
                      <tr
                        key={rowIndex}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-900/40 transition-colors"
                      >
                        {row.map((cell, cellIndex) => (
                          <td
                            key={cellIndex}
                            className={`px-4 py-3 align-top tabular-nums ${
                              cellIndex === 0
                                ? 'font-medium text-slate-900 dark:text-slate-100'
                                : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case 'steps':
            return (
              <ol key={index} className="my-6 space-y-4">
                {block.items.map((step, sIdx) => (
                  <li
                    key={sIdx}
                    className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B1120] p-4 sm:p-5"
                  >
                    <div className="flex items-start gap-3.5">
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-sky-500/40 bg-sky-500/10 font-mono text-xs font-bold text-sky-700 dark:text-cyan-300">
                        {sIdx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-slate-900 dark:text-white">
                          {step.title}
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {step.detail}
                        </p>
                        {step.code && (
                          <CodeBlock code={step.code} language="bash" />
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            );

          case 'screenshot':
            return (
              <ScreenshotFigure
                key={index}
                src={block.src}
                alt={block.alt}
                caption={block.caption}
                expectedPath={block.expectedPath}
              />
            );

          case 'diagram':
            return (
              <ArchitectureDiagram
                key={index}
                variant={block.variant}
                caption={block.caption}
              />
            );

          case 'faq':
            return (
              <div key={index} className="my-5 space-y-2.5">
                {block.items.map((item, fIdx) => {
                  const isOpen = !!openFaq[fIdx];
                  return (
                    <div
                      key={fIdx}
                      className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B1120] overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => toggleFaq(fIdx)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors cursor-pointer"
                      >
                        <span>{item.question}</span>
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 text-slate-400 transition-transform ${
                            isOpen ? 'rotate-180 text-sky-600 dark:text-cyan-400' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="border-t border-slate-200/80 dark:border-slate-800/80 px-4 py-3.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {item.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
        }
      })}
    </div>
  );
};
