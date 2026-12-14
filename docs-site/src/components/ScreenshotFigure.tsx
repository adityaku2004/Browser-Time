import React, { useEffect, useState } from 'react';
import { Image as ImageIcon, Maximize2, X } from 'lucide-react';

interface ScreenshotFigureProps {
  src: string;
  alt: string;
  caption: string;
  expectedPath: string;
}

export const ScreenshotFigure: React.FC<ScreenshotFigureProps> = ({
  src,
  alt,
  caption,
  expectedPath,
}) => {
  const [hasError, setHasError] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const baseUrl = import.meta.env.BASE_URL || './';
  const resolvedSrc = `${baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`}images/${src}`;

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen]);

  return (
    <>
      <figure className="my-6 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B1120] overflow-hidden shadow-sm">
        {!hasError ? (
          <div className="relative group bg-slate-100 dark:bg-slate-950/80">
            <img
              src={resolvedSrc}
              alt={alt}
              loading="lazy"
              onError={() => setHasError(true)}
              className="w-full h-auto max-h-[480px] object-contain mx-auto block"
            />
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label={`Open enlarged screenshot: ${alt}`}
              className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-950/85 px-2.5 py-1.5 text-xs font-medium text-slate-200 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:border-cyan-400/60 transition-opacity cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>Expand</span>
            </button>
          </div>
        ) : (
          <div className="px-6 py-9 bg-slate-50 dark:bg-[#080D19] border-b border-slate-200 dark:border-slate-800/80 flex flex-col items-center justify-center text-center">
            <div className="w-11 h-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 flex items-center justify-center mb-3">
              <ImageIcon className="w-5 h-5 text-sky-600 dark:text-cyan-400" />
            </div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Screenshot Ready for Capture
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 max-w-md">
              Drop a live extension capture at{' '}
              <code className="font-mono text-sky-700 dark:text-cyan-300 bg-slate-200/70 dark:bg-slate-900 px-1.5 py-0.5 rounded">
                {expectedPath}
              </code>{' '}
              to render it here automatically.
            </p>
          </div>
        )}

        <figcaption className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-200/80 dark:border-slate-800/80">
          {caption}
        </figcaption>
      </figure>

      {lightboxOpen && !hasError && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-w-5xl w-full rounded-2xl border border-slate-800 bg-[#0B1120] p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-2 pb-2.5">
              <span className="text-xs font-medium text-slate-300 truncate">{alt}</span>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close enlarged screenshot"
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-700 text-slate-300 hover:text-white hover:border-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={resolvedSrc}
              alt={alt}
              className="w-full max-h-[82vh] object-contain rounded-lg bg-slate-950"
            />
          </div>
        </div>
      )}
    </>
  );
};
