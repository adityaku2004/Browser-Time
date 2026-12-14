import React from 'react';

interface ArchitectureDiagramProps {
  variant: 'architecture' | 'tracking-lifecycle' | 'score-formula';
  caption: string;
}

export const ArchitectureDiagram: React.FC<ArchitectureDiagramProps> = ({
  variant,
  caption,
}) => {
  return (
    <figure className="my-6 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B1120] overflow-hidden">
      <div className="p-5 overflow-x-auto bg-slate-50/70 dark:bg-[#070B14]">
        {variant === 'architecture' && (
          <svg
            viewBox="0 0 760 230"
            className="w-full min-w-[580px] h-auto"
            role="img"
            aria-label="FocusTrack Extension and Documentation Portal Architecture"
          >
            <rect
              x="16"
              y="26"
              width="210"
              height="176"
              rx="12"
              className="fill-white dark:fill-[#0F172A] stroke-slate-300 dark:stroke-slate-700"
              strokeWidth="1.5"
            />
            <text x="34" y="54" className="fill-sky-600 dark:fill-cyan-400 text-[11px] font-mono font-semibold">
              MV3 RUNTIME
            </text>
            <text x="34" y="76" className="fill-slate-900 dark:fill-slate-100 text-[14px] font-bold">
              public/background.js
            </text>
            <text x="34" y="102" className="fill-slate-600 dark:fill-slate-400 text-[11px] font-mono">
              • tabs.onActivated / onUpdated
            </text>
            <text x="34" y="122" className="fill-slate-600 dark:fill-slate-400 text-[11px] font-mono">
              • windows.onFocusChanged
            </text>
            <text x="34" y="142" className="fill-slate-600 dark:fill-slate-400 text-[11px] font-mono">
              • idle.onStateChanged
            </text>
            <text x="34" y="162" className="fill-slate-600 dark:fill-slate-400 text-[11px] font-mono">
              • 30s browsertime-heartbeat
            </text>

            <path d="M226 114H272" stroke="#38BDF8" strokeWidth="2" strokeDasharray="4 4" />
            <polygon points="272,109 282,114 272,119" fill="#38BDF8" />

            <rect
              x="282"
              y="54"
              width="196"
              height="120"
              rx="12"
              className="fill-white dark:fill-[#0F172A] stroke-cyan-500/60"
              strokeWidth="1.5"
            />
            <text x="300" y="82" className="fill-sky-600 dark:fill-cyan-400 text-[11px] font-mono font-semibold">
              LOCAL SANDBOX
            </text>
            <text x="300" y="104" className="fill-slate-900 dark:fill-slate-100 text-[13px] font-bold">
              browsertime_telemetry_v1
            </text>
            <text x="300" y="128" className="fill-slate-600 dark:fill-slate-400 text-[11px] font-mono">
              chrome.storage.local
            </text>
            <text x="300" y="146" className="fill-slate-600 dark:fill-slate-400 text-[11px] font-mono">
              window.localStorage
            </text>

            <path d="M478 114H524" stroke="#22D3EE" strokeWidth="2" strokeDasharray="4 4" />
            <polygon points="524,109 534,114 524,119" fill="#22D3EE" />

            <rect
              x="534"
              y="26"
              width="210"
              height="176"
              rx="12"
              className="fill-white dark:fill-[#0F172A] stroke-slate-300 dark:stroke-slate-700"
              strokeWidth="1.5"
            />
            <text x="552" y="54" className="fill-sky-600 dark:fill-cyan-400 text-[11px] font-mono font-semibold">
              REACT EXTENSION UI
            </text>
            <text x="552" y="76" className="fill-slate-900 dark:fill-slate-100 text-[14px] font-bold">
              Dashboard &amp; Analytics
            </text>
            <text x="552" y="102" className="fill-slate-600 dark:fill-slate-400 text-[11px] font-mono">
              • Dashboard &amp; Weekly Trends
            </text>
            <text x="552" y="122" className="fill-slate-600 dark:fill-slate-400 text-[11px] font-mono">
              • Return Analysis (5m merge)
            </text>
            <text x="552" y="142" className="fill-slate-600 dark:fill-slate-400 text-[11px] font-mono">
              • Website Calendar &amp; Replay
            </text>
            <text x="552" y="162" className="fill-slate-600 dark:fill-slate-400 text-[11px] font-mono">
              • chrome-dist / firefox-dist
            </text>
          </svg>
        )}

        {variant === 'tracking-lifecycle' && (
          <svg
            viewBox="0 0 760 170"
            className="w-full min-w-[580px] h-auto"
            role="img"
            aria-label="Active Tab Tracking Lifecycle"
          >
            {[
              { x: 16, step: '01 ACTIVE TAB', title: 'URL Check & Filter', sub: 'Skip internal & blacklist' },
              { x: 204, step: '02 COUNTING', title: 'Session Timer Runs', sub: '30s alarm checkpoints' },
              { x: 392, step: '03 GUARD', title: 'Pause Triggers', sub: 'Idle, lock, blur, close' },
              { x: 580, step: '04 PERSIST', title: 'Local Storage Sync', sub: 'Commit WebsiteVisit' },
            ].map((node, index) => (
              <g key={node.step}>
                <rect
                  x={node.x}
                  y="28"
                  width="164"
                  height="112"
                  rx="12"
                  className="fill-white dark:fill-[#0F172A] stroke-slate-300 dark:stroke-slate-700"
                  strokeWidth="1.5"
                />
                <text x={node.x + 14} y="54" className="fill-sky-600 dark:fill-cyan-400 text-[10px] font-mono font-semibold">
                  {node.step}
                </text>
                <text x={node.x + 14} y="78" className="fill-slate-900 dark:fill-slate-100 text-[13px] font-bold">
                  {node.title}
                </text>
                <text x={node.x + 14} y="104" className="fill-slate-600 dark:fill-slate-400 text-[11px]">
                  {node.sub}
                </text>
                {index < 3 && (
                  <>
                    <path d={`M${node.x + 164} 84H${node.x + 180}`} stroke="#38BDF8" strokeWidth="2" />
                    <polygon points={`${node.x + 180},79 ${node.x + 188},84 ${node.x + 180},89`} fill="#38BDF8" />
                  </>
                )}
              </g>
            ))}
          </svg>
        )}

        {variant === 'score-formula' && (
          <svg
            viewBox="0 0 760 165"
            className="w-full min-w-[580px] h-auto"
            role="img"
            aria-label="Productivity Score Calculation Pipeline"
          >
            <rect
              x="16"
              y="26"
              width="218"
              height="112"
              rx="12"
              className="fill-white dark:fill-[#0F172A] stroke-emerald-500/45"
              strokeWidth="1.5"
            />
            <text x="32" y="54" className="fill-emerald-600 dark:fill-emerald-400 text-[10px] font-mono font-semibold">
              PRODUCTIVE BUCKET
            </text>
            <text x="32" y="78" className="fill-slate-900 dark:fill-slate-100 text-[13px] font-bold">
              Productive Seconds
            </text>
            <text x="32" y="102" className="fill-slate-600 dark:fill-slate-400 text-[11px]">
              Docs, Dev Tools, Design, Custom
            </text>

            <path d="M234 82H268" stroke="#38BDF8" strokeWidth="2" />
            <polygon points="268,77 278,82 268,87" fill="#38BDF8" />

            <rect
              x="278"
              y="26"
              width="210"
              height="112"
              rx="12"
              className="fill-white dark:fill-[#0F172A] stroke-cyan-500/60"
              strokeWidth="1.5"
            />
            <text x="294" y="54" className="fill-sky-600 dark:fill-cyan-400 text-[10px] font-mono font-semibold">
              RATIO CALCULATION
            </text>
            <text x="294" y="78" className="fill-slate-900 dark:fill-slate-100 text-[13px] font-bold">
              Productive / Total Active
            </text>
            <text x="294" y="102" className="fill-slate-600 dark:fill-slate-400 text-[11px] font-mono">
              Normalized to 0–100 index
            </text>

            <path d="M488 82H522" stroke="#22D3EE" strokeWidth="2" />
            <polygon points="522,77 532,82 522,87" fill="#22D3EE" />

            <rect
              x="532"
              y="26"
              width="212"
              height="112"
              rx="12"
              className="fill-white dark:fill-[#0F172A] stroke-slate-300 dark:stroke-slate-700"
              strokeWidth="1.5"
            />
            <text x="548" y="54" className="fill-sky-600 dark:fill-cyan-400 text-[10px] font-mono font-semibold">
              VISUAL OUTPUTS
            </text>
            <text x="548" y="78" className="fill-slate-900 dark:fill-slate-100 text-[13px] font-bold">
              Score Gauge &amp; Trends
            </text>
            <text x="548" y="102" className="fill-slate-600 dark:fill-slate-400 text-[11px]">
              Weekly Trends + Heatmap Grid
            </text>
          </svg>
        )}
      </div>
      <figcaption className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800/80">
        {caption}
      </figcaption>
    </figure>
  );
};
