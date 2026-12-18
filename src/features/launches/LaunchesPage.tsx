import { useState, type ReactNode } from 'react';

import { PAGE_SIZE } from '../../api/launches';
import { Pagination } from '../../components/Pagination';
import { StateMessage } from '../../components/StateMessage';
import { useDebouncedCallback } from '../../hooks/useDebouncedCallback';
import { FilterBar } from './components/FilterBar';
import { LaunchGrid, LaunchGridSkeleton } from './components/LaunchGrid';
import { useLaunches } from './hooks/useLaunches';
import { useLaunchFilters } from './hooks/useLaunchFilters';

/** e.g. "Showing 13–24 of 138 launches" */
function getSummary(page: number, totalCount: number) {
  if (totalCount === 0) {
    return 'No launches';
  }
  const first = (page - 1) * PAGE_SIZE + 1;
  const last = Math.min(page * PAGE_SIZE, totalCount);
  return `Showing ${first}–${last} of ${totalCount} ${totalCount === 1 ? 'launch' : 'launches'}`;
}

export function LaunchesPage() {
  const [filters, updateFilters] = useLaunchFilters();
  // What's typed; filters.search only changes once typing stops
  const [searchText, setSearchText] = useState(filters.search);
  // So the spinner in the search box shows for a new search, not a new year
  const [searchChangedLast, setSearchChangedLast] = useState(false);
  const { data, error, isFetching, isPlaceholderData, refetch } =
    useLaunches(filters);
  const pageCount = data ? Math.ceil(data.totalCount / PAGE_SIZE) : 0;

  // Search once typing stops, and only with 3 or more characters
  const applySearch = useDebouncedCallback((text: string) => {
    const search = text.trim();
    setSearchChangedLast(true);
    updateFilters({ search: search.length >= 3 ? search : '' });
  }, 500);

  function handleSearchTextChange(text: string) {
    setSearchText(text);
    applySearch(text);
  }

  function handleYearChange(year: number | undefined) {
    setSearchChangedLast(false);
    updateFilters({ year });
  }

  function handlePageChange(page: number) {
    setSearchChangedLast(false);
    updateFilters({ page });
  }

  function clearFilters() {
    setSearchText('');
    // Replaces a search still waiting to run, so it can't come back after the clear
    applySearch('');
    setSearchChangedLast(false);
    updateFilters({ search: '', year: undefined });
  }

  let results: ReactNode;
  if (data) {
    results =
      data.launches.length > 0 ? (
        <LaunchGrid launches={data.launches} />
      ) : (
        <StateMessage
          title="No launches match your search"
          message="Try another mission name or year."
          actionLabel="Clear filters"
          onAction={clearFilters}
        />
      );
  } else if (error && !isFetching) {
    const isRateLimited = error.cause === 429;
    results = (
      <StateMessage
        role="alert"
        title={
          isRateLimited ? 'Too many requests' : 'Launches could not be loaded'
        }
        message={
          isRateLimited
            ? 'The launch data allows 15 requests an hour. Please try again later.'
            : 'Check your connection and try again.'
        }
        actionLabel="Retry"
        onAction={() => void refetch()}
      />
    );
  } else {
    // Also while Retry loads again, so the old error doesn't stay on screen
    results = <LaunchGridSkeleton />;
  }

  return (
    <>
      <h1 className="mb-1.5 font-display text-[40px] font-semibold tracking-[-0.02em]">
        SpaceX launches
      </h1>
      <p className="mb-7 text-text-muted">
        Browse every mission, from Falcon 1 to Starship.
      </p>

      <FilterBar
        searchText={searchText}
        year={filters.year}
        isSearching={isPlaceholderData && searchChangedLast}
        onSearchTextChange={handleSearchTextChange}
        onYearChange={handleYearChange}
      />

      {/* isPlaceholderData: the old results stay, faded, while new ones load */}
      <div
        aria-busy={isPlaceholderData}
        className={`transition-opacity ${isPlaceholderData ? 'opacity-50' : ''}`}
      >
        {results}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5 text-[13px] text-text-muted">
        {data && <p>{getSummary(filters.page, data.totalCount)}</p>}
        {pageCount > 1 && (
          <Pagination
            page={filters.page}
            pageCount={pageCount}
            onPageChange={handlePageChange}
          />
        )}
        <p>
          Data source:{' '}
          <a
            href="https://thespacedevs.com"
            className="text-accent underline underline-offset-2 hover:text-accent-hover"
          >
            The Space Devs
          </a>
        </p>
      </div>
    </>
  );
}
