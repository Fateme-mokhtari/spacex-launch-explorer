import { LoaderCircle, Search } from 'lucide-react';

import { LAUNCH_YEARS } from '../hooks/useLaunchFilters';

const FIELD_CLASSES =
  'flex h-12 items-center rounded-[14px] border border-border-strong bg-surface px-3.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent';

type Props = {
  searchText: string;
  year?: number;
  /** Shows a spinner in place of the search icon */
  isSearching: boolean;
  onSearchTextChange: (text: string) => void;
  onYearChange: (year: number | undefined) => void;
};

export function FilterBar({
  searchText,
  year,
  isSearching,
  onSearchTextChange,
  onYearChange,
}: Props) {
  return (
    <div className="mb-7 flex flex-wrap gap-3">
      <label className={`${FIELD_CLASSES} flex-[999_1_320px] gap-2.5`}>
        {isSearching ? (
          <LoaderCircle
            size={18}
            strokeWidth={1.8}
            className="shrink-0 text-text-muted motion-safe:animate-spin"
          />
        ) : (
          <Search
            size={18}
            strokeWidth={1.8}
            className="shrink-0 text-text-muted"
          />
        )}
        <span className="sr-only">Search by mission name</span>
        <input
          type="search"
          value={searchText}
          onChange={(event) => onSearchTextChange(event.target.value)}
          placeholder="Search mission, e.g. Crew-9"
          className="min-w-0 flex-1 bg-transparent text-[15px] outline-none"
        />
      </label>

      <label className={`${FIELD_CLASSES} flex-[1_1_180px] gap-2`}>
        <span className="text-[13px] text-text-muted">Year</span>
        <select
          value={year ?? ''}
          onChange={(event) =>
            onYearChange(Number(event.target.value) || undefined)
          }
          className="flex-1 bg-transparent text-[15px] outline-none"
        >
          <option value="">All years</option>
          {LAUNCH_YEARS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
