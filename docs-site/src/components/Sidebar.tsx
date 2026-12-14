import React, { useState } from 'react';
import { ChevronDown, ChevronRight, ExternalLink, X } from 'lucide-react';
import { SIDEBAR_GROUPS } from '@docs/index';

interface SidebarProps {
  currentRoute: string;
  onNavigate: (to: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  collapsed: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentRoute,
  onNavigate,
  mobileOpen,
  onCloseMobile,
  collapsed,
}) => {
  const [closedGroups, setClosedGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (title: string) => {
    setClosedGroups((prev) => ({
      ...prev,
      [title]: !prev[title],
    }));
  };

  const renderTree = () => (
    <div className="space-y-5 py-2">
      {SIDEBAR_GROUPS.map((group) => {
        const isClosed = !!closedGroups[group.title];
        return (
          <div key={group.title}>
            <button
              type="button"
              onClick={() => toggleGroup(group.title)}
              aria-expanded={!isClosed}
              className="flex w-full items-center justify-between px-2.5 py-1 text-[11px] font-bold tracking-wider text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer"
            >
              <span>{group.title}</span>
              {isClosed ? (
                <ChevronRight className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            {!isClosed && (
              <ul className="mt-1.5 space-y-0.5 border-l border-slate-200 dark:border-slate-800/80 ml-2.5 pl-2.5">
                {group.items.map((item) => {
                  if (item.external) {
                    return (
                      <li key={item.label}>
                        <a
                          href={item.to}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                        >
                          <span>{item.label}</span>
                          <ExternalLink className="w-3 h-3 opacity-70" />
                        </a>
                      </li>
                    );
                  }

                  const active = currentRoute === item.to;
                  return (
                    <li key={item.to}>
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate(item.to);
                          onCloseMobile();
                        }}
                        className={`flex w-full items-center text-left rounded-lg px-2.5 py-1.5 text-[13px] transition-colors cursor-pointer ${
                          active
                            ? 'font-semibold text-sky-600 dark:text-cyan-300 bg-sky-500/10 dark:bg-cyan-400/10'
                            : 'font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-100'
                        }`}
                      >
                        {item.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      {!collapsed && (
        <aside
          aria-label="Documentation Navigation"
          className="hidden lg:block w-64 shrink-0 border-r border-slate-200/90 dark:border-slate-800/80"
        >
          <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto px-4 py-6">
            {renderTree()}
          </div>
        </aside>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            aria-label="Mobile Documentation Navigation"
            className="relative z-10 w-72 max-w-[85vw] h-full overflow-y-auto border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#080D19] p-4 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-4 mb-3 border-b border-slate-200 dark:border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Documentation
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderTree()}
          </aside>
        </div>
      )}
    </>
  );
};
