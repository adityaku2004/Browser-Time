import React, { useEffect, useState } from 'react';
import { getDocBySlug } from '@docs/index';
import { useTheme } from './hooks/useTheme';
import { useHashRoute } from './hooks/useHashRoute';
import { DocsLayout } from './layouts/DocsLayout';
import { SearchModal } from './components/SearchModal';
import { HomePage } from './pages/HomePage';
import { DocPageView } from './pages/DocPageView';

const DEFAULT_TITLE =
  'FocusTrack Documentation – Browser Time Tracking & Productivity Analytics';
const DEFAULT_DESCRIPTION =
  'Official FocusTrack documentation. Learn how to track website usage, analyze browsing habits, monitor productivity, and understand your online activity.';

export const App: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { route, navigate } = useHashRoute();

  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [desktopSidebarCollapsed, setDesktopSidebarCollapsed] = useState(false);

  // Global Ctrl+K / Cmd+K shortcut for documentation search
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Synchronize document title and meta description per active documentation page
  useEffect(() => {
    const activeDoc = route === '/' ? undefined : getDocBySlug(route);
    document.title = activeDoc
      ? `${activeDoc.title} · FocusTrack Documentation`
      : DEFAULT_TITLE;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        activeDoc ? activeDoc.description : DEFAULT_DESCRIPTION
      );
    }
  }, [route]);

  return (
    <DocsLayout
      currentRoute={route}
      onNavigate={navigate}
      onOpenSearch={() => setSearchOpen(true)}
      theme={theme}
      onToggleTheme={toggleTheme}
      sidebarOpen={mobileSidebarOpen}
      onToggleSidebar={() => setMobileSidebarOpen((prev) => !prev)}
      onCloseMobileSidebar={() => setMobileSidebarOpen(false)}
      desktopSidebarCollapsed={desktopSidebarCollapsed}
      onToggleDesktopSidebar={() => setDesktopSidebarCollapsed((prev) => !prev)}
    >
      {route === '/' ? (
        <HomePage onNavigate={navigate} />
      ) : (
        <DocPageView slug={route} onNavigate={navigate} />
      )}

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelect={navigate}
      />
    </DocsLayout>
  );
};
