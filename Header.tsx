import { useState } from 'react';
import { Moon, RotateCcw, Sun } from 'lucide-react';
import { TabId } from '../types/cricket';

interface HeaderProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onResetData: () => void;
}

const NAV_ITEMS: { id: TabId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'tournaments', label: 'Tournaments' },
  { id: 'auction', label: 'Auction' },
  { id: 'scoring', label: 'Scoring' },
  { id: 'scorecard', label: 'Scorecard' },
  { id: 'players', label: 'Players' },
  { id: 'teams', label: 'Teams & Posters' },
];

export function Header({
  activeTab,
  onTabChange,
  isDark,
  onToggleTheme,
  onResetData,
}: HeaderProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  const handleConfirmReset = () => {
    onResetData();
    setConfirmingReset(false);
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#0b0d12]/95 backdrop-blur-md border-b border-slate-200 dark:border-amber-500/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        {/* Zone 1: Single-line Wordmark */}
        <button
          type="button"
          onClick={() => onTabChange('home')}
          className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-amber-400 whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
        >
          MYcricket
        </button>

        {/* Zone 2: Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 h-full"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative h-full inline-flex items-center text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-amber-700 dark:text-amber-400 font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-600 dark:bg-amber-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme & Reset controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 hover:border-amber-500/60 transition-colors"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {confirmingReset ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-500 transition-colors whitespace-nowrap shrink-0"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg border border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-300 text-xs font-semibold hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Compact scrollable nav for mobile & tablet */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden border-t border-slate-200/80 dark:border-slate-800/80 overflow-x-auto no-scrollbar"
      >
        <div className="flex items-center gap-1 px-3 h-10 min-w-max">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`px-3 h-8 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'gold-grad text-slate-950'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
