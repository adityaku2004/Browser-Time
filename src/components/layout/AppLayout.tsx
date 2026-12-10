import React, { useState } from 'react';
import { Outlet, useLocation } from '../../router/HashRouter';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { TrackingStatusModal } from '../common/TrackingStatusModal';
import { ExtensionPopupModal } from '../common/ExtensionPopupModal';
import { PrivacyModal } from '../common/PrivacyModal';
import { DateRangeOption } from '../../types';
import { Menu, Sun, Moon } from 'lucide-react';
import { useTimeTracking } from '../../hooks/useTimeTracking';

export const AppLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedRange, setSelectedRange] = useState<DateRangeOption>('today');
  const [dateOffset, setDateOffset] = useState(0);
  const location = useLocation();
  const service = useTimeTracking();
  const isDarkMode = service.getSettings().darkMode;

  // Modals
  const [isTrackingModalOpen, setIsTrackingModalOpen] = useState(false);
  const [isPopupModalOpen, setIsPopupModalOpen] = useState(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);

  // Derive dynamic date label from actual current local date
  const getDateLabel = () => {
    const now = new Date();

    if (selectedRange === 'today') {
      const target = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dateOffset);
      const shortDate = target.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (dateOffset === 0) return `Today, ${shortDate}`;
      if (dateOffset === -1) return `Yesterday, ${shortDate}`;
      return target.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    }

    if (selectedRange === 'yesterday') {
      const target = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1 + dateOffset);
      const shortDate = target.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (dateOffset === 0) return `Yesterday, ${shortDate}`;
      return target.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    }

    if (selectedRange === 'week') {
      const target = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dateOffset * 7);
      const utcDate = new Date(Date.UTC(target.getFullYear(), target.getMonth(), target.getDate()));
      const dayNum = utcDate.getUTCDay() || 7;
      utcDate.setUTCDate(utcDate.getUTCDate() + 4 - dayNum);
      const yearStart = new Date(Date.UTC(utcDate.getUTCFullYear(), 0, 1));
      const weekNo = Math.ceil((((utcDate.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
      return `Week ${weekNo}, ${utcDate.getUTCFullYear()}`;
    }

    const targetMonth = new Date(now.getFullYear(), now.getMonth() + dateOffset, 1);
    return targetMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const handleChangeRange = (range: DateRangeOption) => {
    setSelectedRange(range);
    setDateOffset(0);
  };

  const handlePrevDate = () => setDateOffset((prev) => prev - 1);
  const handleNextDate = () => setDateOffset((prev) => Math.min(0, prev + 1));

  const isSelfHeadered =
    location.pathname === '/dashboard' ||
    location.pathname === '/' ||
    location.pathname === '/return-analysis' ||
    location.pathname === '/calendar';

  return (
    <div className="min-h-screen bg-[#16181D] text-slate-100 flex">
      {/* Desktop & Tablet Sidebar */}
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed(!collapsed)}
        onOpenTrackingModal={() => setIsTrackingModalOpen(true)}
        onOpenPopupModal={() => setIsPopupModalOpen(true)}
        onOpenPrivacyModal={() => setIsPrivacyModalOpen(true)}
      />

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${
          collapsed ? 'md:ml-20' : 'md:ml-64'
        }`}
      >
        {/* On non-self-headered pages, render traditional header */}
        {!isSelfHeadered ? (
          <Header
            selectedRange={selectedRange}
            onChangeRange={handleChangeRange}
            onPrevDate={handlePrevDate}
            onNextDate={handleNextDate}
            dateLabel={getDateLabel()}
            onOpenTrackingModal={() => setIsTrackingModalOpen(true)}
            onOpenPopupModal={() => setIsPopupModalOpen(true)}
            onOpenPrivacyModal={() => setIsPrivacyModalOpen(true)}
            onToggleMobileSidebar={() => setMobileOpen(!mobileOpen)}
          />
        ) : (
          /* On Dashboard, small mobile-only bar for drawer toggle */
          <div className="md:hidden flex items-center justify-between p-3 border-b border-[#23262F] bg-[#16181D]">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="p-2 rounded-xl bg-[#1E2026] border border-[#2B2F3A] text-slate-300"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-bold text-sm text-white">Browser Time</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => service.updateSettings({ darkMode: !isDarkMode })}
                className="p-1.5 rounded-full bg-[#1E2026] border border-[#2B2F3A] text-slate-300"
                title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                aria-label={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-sky-400" />}
              </button>
              <button
                type="button"
                onClick={() => setIsPopupModalOpen(true)}
                className="px-2.5 py-1 rounded-full bg-[#1E2026] border border-[#2B2F3A] text-xs text-[#4EECD3]"
              >
                Popup
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 lg:p-7 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Interactive Global Modals */}
      <TrackingStatusModal
        isOpen={isTrackingModalOpen}
        onClose={() => setIsTrackingModalOpen(false)}
      />
      <ExtensionPopupModal
        isOpen={isPopupModalOpen}
        onClose={() => setIsPopupModalOpen(false)}
      />
      <PrivacyModal
        isOpen={isPrivacyModalOpen}
        onClose={() => setIsPrivacyModalOpen(false)}
      />
    </div>
  );
};
