import React from 'react';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Calendar,
  Clock,
  ExternalLink,
  FileSpreadsheet,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { SIDEBAR_GROUPS, SITE_CONFIG } from '@docs/index';
import { BrandLogo } from '../components/BrandLogo';
import { CodeBlock } from '../components/CodeBlock';

interface HomePageProps {
  onNavigate: (to: string) => void;
}

const FEATURE_CARDS = [
  {
    title: 'Automatic Website Time Tracking',
    description:
      'Monitors active tabs in foreground windows using Chrome & Firefox MV3 events, pausing automatically on idle, screen lock, blur, and window close.',
    icon: Clock,
    to: '/user-guide/time-tracking',
  },
  {
    title: 'Browsing Statistics',
    description:
      'Aggregates daily, hourly, and domain-level sessions across Today, Websites, Live Tabs, and an 84-day rolling History log.',
    icon: BarChart3,
    to: '/features/usage-statistics',
  },
  {
    title: 'Productivity Analytics',
    description:
      'Calculates 0–100 Productivity Scores, 7-day Weekly Trends curves, focus streaks, context switch rates, and distraction warnings.',
    icon: Activity,
    to: '/features/productivity-score',
  },
  {
    title: 'Activity Heatmaps',
    description:
      'Visualize habits across a 12-week Dashboard Heatmap, Website Visit Calendar (Month/Week/Day), Day Comparison, and 24-hour Browsing Replay.',
    icon: Calendar,
    to: '/user-guide/heatmaps',
  },
  {
    title: 'Website Usage Reports',
    description:
      'Analyze revisit patterns in Return Analysis with 5-minute session merging, 00:00–24:00 session timelines, and JSON usage backups.',
    icon: FileSpreadsheet,
    to: '/user-guide/website-analytics',
  },
  {
    title: 'Privacy-Focused Tracking',
    description:
      'Stores telemetry exclusively inside local browser storage under browsertime_telemetry_v1 with zero backend servers or user accounts.',
    icon: ShieldCheck,
    to: '/privacy/overview',
  },
];

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  return (
    <div className="relative overflow-hidden">
      {/* Subtle Background Radial Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[440px] bg-[radial-gradient(ellipse_65%_55%_at_50%_-10%,rgba(56,189,248,0.16),transparent)] dark:bg-[radial-gradient(ellipse_65%_55%_at_50%_-10%,rgba(34,211,238,0.16),transparent)]"
      />

      {/* Hero Section */}
      <section className="relative mx-auto max-w-6xl px-4 sm:px-6 pt-14 pb-16 sm:pt-20 sm:pb-20">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3 mb-6">
              <BrandLogo size="lg" />
              <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
                <span className="font-semibold text-sky-600 dark:text-cyan-400">
                  {SITE_CONFIG.brandName}
                </span>{' '}
                · {SITE_CONFIG.version} · {SITE_CONFIG.packageName}
              </div>
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
              Understand Your Browsing Habits.
            </h1>

            <p className="mt-5 text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300 max-w-2xl">
              A browser time-tracking and productivity analytics extension that
              helps you understand where your time goes online.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('/getting-started/introduction')}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-500 dark:bg-cyan-400 dark:hover:bg-cyan-300 px-5 py-3 text-sm font-semibold text-white dark:text-slate-950 shadow-sm transition-colors cursor-pointer"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('/features/tracking-system')}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] hover:border-sky-500/60 dark:hover:border-cyan-400/60 px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 transition-colors cursor-pointer"
              >
                <span>Explore Features</span>
              </button>
            </div>

            {/* Project Metadata Strip (Zero-pill discipline) */}
            <dl className="mt-10 grid grid-cols-2 sm:grid-cols-3 gap-6 border-t border-slate-200 dark:border-slate-800/80 pt-6">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Latest Version
                </dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-white">
                  {SITE_CONFIG.version} (MV3)
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Supported Browsers
                </dt>
                <dd className="mt-1 text-sm font-medium text-slate-900 dark:text-white">
                  Chrome 109+, Firefox 109+, Edge, Brave
                </dd>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Telemetry Model
                </dt>
                <dd className="mt-1 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                  100% Local Browser Storage
                </dd>
              </div>
            </dl>
          </div>

          {/* Quick Installation Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white/90 dark:bg-[#0B1120]/90 p-5 sm:p-6 shadow-lg backdrop-blur-sm">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                  <Terminal className="w-4 h-4 text-sky-600 dark:text-cyan-400" />
                  <span>Quick Installation</span>
                </div>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  chrome-dist &amp; firefox-dist
                </span>
              </div>

              <CodeBlock
                language="bash"
                filename="Build Multi-Browser Distributions"
                code={'npm install\nnpm run build'}
              />

              <ul className="space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                <li>
                  <strong className="text-slate-900 dark:text-slate-100">Chrome / Edge / Brave:</strong>{' '}
                  Load unpacked <code className="font-mono">chrome-dist/</code> at{' '}
                  <code className="font-mono">chrome://extensions</code>.
                </li>
                <li>
                  <strong className="text-slate-900 dark:text-slate-100">Mozilla Firefox:</strong>{' '}
                  Load <code className="font-mono">firefox-dist/manifest.json</code> via{' '}
                  <code className="font-mono">about:debugging</code>.
                </li>
              </ul>

              <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                <a
                  href={SITE_CONFIG.githubRepoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-sky-600 dark:text-cyan-400 hover:underline"
                >
                  <span>GitHub Repository</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={SITE_CONFIG.firefoxAddonsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-sky-600 dark:text-cyan-400 hover:underline"
                >
                  <span>Firefox Add-ons Listing</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Overview Cards */}
      <section className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-[#080D19]/70 py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Core Extension Capabilities
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Every documented module reflects live features implemented in the extension codebase.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/getting-started/installation')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 dark:text-cyan-400 hover:underline cursor-pointer self-start sm:self-auto"
            >
              <span>Installation Guide</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.title}
                  type="button"
                  onClick={() => onNavigate(card.to)}
                  className="group text-left rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B1120] p-6 hover:border-sky-500/60 dark:hover:border-cyan-400/50 transition-all shadow-xs cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl border border-sky-500/25 bg-sky-500/10 dark:bg-cyan-400/10 flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5 text-sky-600 dark:text-cyan-400" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-cyan-300 transition-colors">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {card.description}
                    </p>
                  </div>

                  <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-cyan-400">
                    <span>Read documentation</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Complete Documentation Navigation Directory */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-14 sm:py-16">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">
          Browse Documentation by Section
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-8">
          Jump directly to guides for users, privacy audits, troubleshooting, or extension contributors.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SIDEBAR_GROUPS.map((group) => (
            <div
              key={group.title}
              className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B1120] p-5"
            >
              <div className="text-[11px] font-bold tracking-wider uppercase text-sky-600 dark:text-cyan-400 mb-3">
                {group.title}
              </div>
              <ul className="space-y-2 text-sm">
                {group.items.map((item) => (
                  <li key={item.label}>
                    {item.external ? (
                      <a
                        href={item.to}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-cyan-300 transition-colors"
                      >
                        <span>{item.label}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onNavigate(item.to)}
                        className="text-left text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-cyan-300 transition-colors cursor-pointer"
                      >
                        {item.label}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
