import { Rocket } from 'lucide-react';

import type { LaunchView } from '../features/launches/hooks/useLaunchFilters';

type Props = {
  view: LaunchView;
  favouriteCount: number;
  onViewChange: (view: LaunchView) => void;
};

export function Header({ view, favouriteCount, onViewChange }: Props) {
  const tabs: { view: LaunchView; label: string }[] = [
    { view: 'all', label: 'All launches' },
    { view: 'favourites', label: `Favourites · ${favouriteCount}` },
  ];

  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-8">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-[9px] bg-text text-white">
            <Rocket size={18} strokeWidth={1.8} />
          </span>
          <span className="font-display text-lg font-semibold">
            Launch explorer
          </span>
        </div>

        <nav
          aria-label="Views"
          className="flex gap-1 rounded-xl bg-muted-surface p-1"
        >
          {tabs.map((tab) => (
            <button
              key={tab.view}
              type="button"
              aria-pressed={tab.view === view}
              onClick={() => onViewChange(tab.view)}
              className={`h-11 cursor-pointer rounded-[9px] px-3.5 text-sm ${tab.view === view ? 'bg-surface font-medium' : 'text-text-muted hover:text-text'}`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
