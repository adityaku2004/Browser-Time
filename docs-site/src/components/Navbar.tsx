import React from 'react';
import { ExternalLink, Menu, Moon, PanelLeftClose, PanelLeftOpen, Search, Sun } from 'lucide-react';
import { SITE_CONFIG } from '@docs/index';
import { DocsTheme } from '../hooks/useTheme';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  currentRoute: string;
  onNavigate: (to: string) => void;
  onOpenSearch: () => void;
  theme: DocsTheme;
  onToggleTheme: () => void;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  desktopSidebarCollapsed: boolean;
  onToggleDesktopSidebar: () => void;
}

const TOP_NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Docs', to: '/getting-started/introduction' },
  { label: 'Features', to: '/features/tracking-system' },
  { label: 'Privacy', to: '/privacy/overview' },
  { label: 'Changelog', to: '/project/changelog' },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentRoute,
  onNavigate,
  onOpenSearch,
  theme,
  onToggleTheme,
  sidebarOpen,
  onToggleSidebar,
  desktopSidebarCollapsed,
  onToggleDesktopSidebar,
}) => {
  const isHome = currentRoute === '/';

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-slate-200/90 dark:border-slate-800/80 bg-white/85 dark:bg-[#060911]/85 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
        {/* Zone 1: Brand + Sidebar Toggles */}
        <div className="flex items-center gap-2.5 min-w-0">
          {!isHome && (
            <>
              <button
                type="button"
                onClick={onToggleSidebar}
                aria-label={sidebarOpen ? 'Close navigation sidebar' : 'Open navigation sidebar'}
                className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-sky-500/50 hover:text-sky-600 dark:hover:text-cyan-300 transition-colors cursor-pointer"
              >
                <Menu className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onToggleDesktopSidebar}
                aria-label={desktopSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                title={desktopSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="hidden lg:inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:border-sky-500/50 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
              >
                {desktopSidebarCollapsed ? (
                  <PanelLeftOpen className="w-4 h-4" />
                ) : (
                  <PanelLeftClose className="w-4 h-4" />
                )}
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer group"
          >
            <BrandLogo size="sm" />
            <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-cyan-300 transition-colors">
              {SITE_CONFIG.brandName}
            </span>
          </button>

          <span className="hidden sm:inline font-mono text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap shrink-0">
            · {SITE_CONFIG.version}
          </span>
        </div>

        {/* Zone 2: Primary Top Links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-1 whitespace-nowrap"
        >
          {TOP_NAV_LINKS.map((item) => {
            const active =
              item.to === '/'
                ? currentRoute === '/'
                : currentRoute.startsWith(`/${item.to.split('/')[1]}`) ||
                  (item.to === '/getting-started/introduction' &&
                    (currentRoute.startsWith('/getting-started') ||
                      currentRoute.startsWith('/user-guide') ||
                      currentRoute.startsWith('/support') ||
                      currentRoute.startsWith('/developers')));

            return (
              <button
                key={item.to}
                type="button"
                onClick={() => onNavigate(item.to)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'text-sky-600 dark:text-cyan-300 bg-sky-500/10 dark:bg-cyan-400/10'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Search, Theme Toggle, Repository Link */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search documentation"
            className="inline-flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-[#0B1120] px-3 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:border-sky-500/60 dark:hover:border-cyan-400/50 hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-slate-500 dark:text-cyan-400" />
            <span className="hidden sm:inline whitespace-nowrap">Search docs...</span>
            <kbd className="hidden sm:inline-block rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 dark:text-slate-400">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] text-slate-600 dark:text-slate-300 hover:border-sky-500/60 dark:hover:border-cyan-400/50 hover:text-sky-600 dark:hover:text-cyan-300 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <a
            href={SITE_CONFIG.githubRepoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-sky-500/60 dark:hover:border-cyan-400/50 hover:text-sky-600 dark:hover:text-cyan-300 transition-colors whitespace-nowrap"
          >
            <span>GitHub</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </header>
  );
};
