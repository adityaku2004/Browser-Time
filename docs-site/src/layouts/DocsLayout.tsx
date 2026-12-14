import React from 'react';
import { SITE_CONFIG } from '@docs/index';
import { DocsTheme } from '../hooks/useTheme';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { BrandLogo } from '../components/BrandLogo';

interface DocsLayoutProps {
  currentRoute: string;
  onNavigate: (to: string) => void;
  onOpenSearch: () => void;
  theme: DocsTheme;
  onToggleTheme: () => void;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onCloseMobileSidebar: () => void;
  desktopSidebarCollapsed: boolean;
  onToggleDesktopSidebar: () => void;
  children: React.ReactNode;
}

export const DocsLayout: React.FC<DocsLayoutProps> = ({
  currentRoute,
  onNavigate,
  onOpenSearch,
  theme,
  onToggleTheme,
  sidebarOpen,
  onToggleSidebar,
  onCloseMobileSidebar,
  desktopSidebarCollapsed,
  onToggleDesktopSidebar,
  children,
}) => {
  const isHome = currentRoute === '/';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#060911] dark:text-slate-100">
      <Navbar
        currentRoute={currentRoute}
        onNavigate={onNavigate}
        onOpenSearch={onOpenSearch}
        theme={theme}
        onToggleTheme={onToggleTheme}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={onToggleSidebar}
        desktopSidebarCollapsed={desktopSidebarCollapsed}
        onToggleDesktopSidebar={onToggleDesktopSidebar}
      />

      <div className="mx-auto w-full max-w-[1440px] flex-1 flex">
        {!isHome && (
          <Sidebar
            currentRoute={currentRoute}
            onNavigate={onNavigate}
            mobileOpen={sidebarOpen}
            onCloseMobile={onCloseMobileSidebar}
            collapsed={desktopSidebarCollapsed}
          />
        )}

        <main className="min-w-0 flex-1">{children}</main>
      </div>

      <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white/60 dark:bg-[#060911]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2.5">
            <BrandLogo size="sm" />
            <span>
              <strong className="text-slate-800 dark:text-slate-200">
                {SITE_CONFIG.brandName} Documentation
              </strong>{' '}
              · {SITE_CONFIG.packageName} ({SITE_CONFIG.version})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/privacy/overview')}
              className="hover:text-sky-600 dark:hover:text-cyan-300 transition-colors cursor-pointer"
            >
              Privacy Architecture
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/developers/build-instructions')}
              className="hover:text-sky-600 dark:hover:text-cyan-300 transition-colors cursor-pointer"
            >
              Build &amp; GitHub Pages
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/project/changelog')}
              className="hover:text-sky-600 dark:hover:text-cyan-300 transition-colors cursor-pointer"
            >
              Changelog
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
