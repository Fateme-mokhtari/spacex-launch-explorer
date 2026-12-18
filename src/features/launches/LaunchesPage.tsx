import { useEffect, useRef, useState, type ReactNode } from 'react';

import { isRateLimitError, PAGE_SIZE } from '../../api/launches';
import { Pagination } from '../../components/Pagination';
import { StateMessage } from '../../components/StateMessage';
import { useDebouncedCallback } from '../../hooks/useDebouncedCallback';
import { useFavouritesStore } from '../favourites/favouritesStore';
import { filterFavourites } from '../favourites/filterFavourites';
import { FilterBar } from './components/FilterBar';
import { LaunchGrid, LaunchGridSkeleton } from './components/LaunchGrid';
import { useLaunches } from './hooks/useLaunches';
import type { LaunchView, UrlFilters } from './hooks/useLaunchFilters';

/** e.g. "Showing 13–24 of 138 launches" */
function getSummary(page: number, totalCount: number) {
  if (totalCount === 0) {
    return 'No launches';
  }
  const first = (page - 1) * PAGE_SIZE + 1;
  const last = Math.min(page * PAGE_SIZE, totalCount);
  return `Showing ${first}–${last} of ${totalCount} ${totalCount === 1 ? 'launch' : 'launches'}`;
}

type Props = {
  filters: UrlFilters;
  onFiltersChange: (changes: Partial<UrlFilters>) => void;
  onViewChange: (view: LaunchView) => void;
};

export function LaunchesPage({
  filters,
  onFiltersChange,
  onViewChange,
}: Props) {
  const isFavouritesView = filters.view === 'favourites';
  // What's typed; filters.search only changes once typing stops
  const [searchText, setSearchText] = useState(filters.search);
  // So the spinner in the search box shows for a new search, not a new year
  const [searchChangedLast, setSearchChangedLast] = useState(false);
  const {
    data: apiData,
    error,
    isFetching,
    isPlaceholderData,
    refetch,
  } = useLaunches(filters, { enabled: !isFavouritesView });
  const favourites = useFavouritesStore((state) => state.favourites);

  // Favourites are filtered here, without API calls
  const data = isFavouritesView
    ? filterFavourites(favourites, filters)
    : apiData;
  const isLoadingNewResults = !isFavouritesView && isPlaceholderData;
  const resultsRef = useRef<HTMLElement>(null);
  const pageCount = data ? Math.ceil(data.totalCount / PAGE_SIZE) : 0;

  // A page past the end, from an old link or after removing the last favourite
  // on a page: move to the last page, so the list, summary and pagination match
  const lastPage = Math.max(pageCount, 1);
  useEffect(() => {
    if (data && filters.page > lastPage) {
      onFiltersChange({ page: lastPage });
    }
  }, [data, lastPage, filters.page, onFiltersChange]);

  // Search once typing stops, and only with 3 or more characters
  const applySearch = useDebouncedCallback((text: string) => {
    const search = text.trim();
    setSearchChangedLast(true);
    onFiltersChange({ search: search.length >= 3 ? search : '' });
  }, 500);

  function handleSearchTextChange(text: string) {
    setSearchText(text);
    applySearch(text);
  }

  function handleYearChange(year: number | undefined) {
    setSearchChangedLast(false);
    onFiltersChange({ year });
  }

  function handlePageChange(page: number) {
    setSearchChangedLast(false);
    onFiltersChange({ page });
    // The new page starts at the top, for keyboard and screen reader users too
    resultsRef.current?.scrollIntoView({ block: 'start' });
    resultsRef.current?.focus({ preventScroll: true });
  }

  function clearFilters() {
    setSearchText('');
    // Replaces a search still waiting to run, so it can't come back after the clear
    applySearch('');
    setSearchChangedLast(false);
    onFiltersChange({ search: '', year: undefined });
  }

  let results: ReactNode;
  if (isFavouritesView && favourites.length === 0) {
    results = (
      <StateMessage
        title="No favourites yet"
        message="Save a launch with its heart button to see it here."
        actionLabel="Show all launches"
        onAction={() => onViewChange('all')}
      />
    );
  } else if (data && data.launches.length > 0) {
    results = <LaunchGrid launches={data.launches} />;
  } else if (data?.totalCount === 0) {
    results = (
      <StateMessage
        title="No launches match your search"
        message="Try another mission name or year."
        actionLabel="Clear filters"
        onAction={clearFilters}
      />
    );
  } else if (error && !isFetching) {
    const isRateLimited = isRateLimitError(error);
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
    // Loading. Also while Retry loads again, so the old error doesn't stay on
    // screen, and on a page past the end until the last page shows
    results = <LaunchGridSkeleton />;
  }

  return (
    <>
      <h1 className="mb-1.5 font-display text-[40px] font-semibold tracking-[-0.02em]">
        {isFavouritesView ? 'Favourites' : 'SpaceX launches'}
      </h1>
      <p className="mb-7 text-text-muted">
        {isFavouritesView
          ? 'The launches you saved, kept in this browser.'
          : 'Browse every mission, from Falcon 1 to Starship.'}
      </p>

      <FilterBar
        searchText={searchText}
        year={filters.year}
        isSearching={isLoadingNewResults && searchChangedLast}
        onSearchTextChange={handleSearchTextChange}
        onYearChange={handleYearChange}
      />

      {/* The old results stay, faded, while new ones load */}
      <section
        ref={resultsRef}
        aria-label="Launches"
        aria-busy={isLoadingNewResults}
        // -1: focused after a page change, but not a Tab stop
        tabIndex={-1}
        className={`scroll-mt-6 transition-opacity outline-none ${isLoadingNewResults ? 'opacity-50' : ''}`}
      >
        {results}
      </section>

      {/* Wide screens: the count on the left, the pages in the centre (the empty
          third column keeps them there). Narrower: both centred, one above the other */}
      <div className="mt-8 flex flex-col items-center gap-4 border-t border-border pt-5 text-[13px] text-text-muted lg:grid lg:grid-cols-[1fr_auto_1fr]">
        {/* A live status, so screen readers read out the new count */}
        <output>{data && getSummary(filters.page, data.totalCount)}</output>
        {pageCount > 1 && (
          <Pagination
            page={filters.page}
            pageCount={pageCount}
            onPageChange={handlePageChange}
          />
        )}
      </div>
    </>
  );
}
