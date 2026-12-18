import { useEffect, useState } from 'react';

import type { LaunchFilters } from '../../../api/launches';

// Falcon 1 first flew in 2006
const FIRST_LAUNCH_YEAR = 2006;
const CURRENT_YEAR = new Date().getUTCFullYear();

/** Every year with SpaceX launches, newest first */
export const LAUNCH_YEARS = Array.from(
  { length: CURRENT_YEAR - FIRST_LAUNCH_YEAR + 1 },
  (_, index) => CURRENT_YEAR - index,
);

function readFiltersFromUrl(): LaunchFilters {
  const params = new URLSearchParams(window.location.search);
  const year = Number(params.get('year'));
  return {
    search: params.get('search') ?? '',
    // Ignore a year the dropdown doesn't offer, e.g. from an edited link
    year: LAUNCH_YEARS.includes(year) ? year : undefined,
  };
}

/** Search and year, kept in the URL (e.g. ?search=crew&year=2024) so they survive a refresh. */
export function useLaunchFilters() {
  const [filters, setFilters] = useState(readFiltersFromUrl);

  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.search) {
      params.set('search', filters.search);
    }
    if (filters.year) {
      params.set('year', String(filters.year));
    }
    const query = params.toString();
    // replaceState, so Back doesn't step through every filter change
    window.history.replaceState(
      null,
      '',
      query ? `?${query}` : window.location.pathname,
    );
  }, [filters]);

  function updateFilters(changes: Partial<LaunchFilters>) {
    setFilters((current) => ({ ...current, ...changes }));
  }

  return [filters, updateFilters] as const;
}
