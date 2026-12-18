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

export type LaunchView = 'all' | 'favourites';

/** The API filters, plus which tab is open */
export interface UrlFilters extends LaunchFilters {
  view: LaunchView;
}

function readFiltersFromUrl(): UrlFilters {
  const params = new URLSearchParams(window.location.search);
  const year = Number(params.get('year'));
  const page = Number(params.get('page'));
  return {
    view: params.get('view') === 'favourites' ? 'favourites' : 'all',
    search: params.get('search') ?? '',
    // Ignore a year the dropdown doesn't offer, e.g. from an edited link
    year: LAUNCH_YEARS.includes(year) ? year : undefined,
    // Page 1 when missing or not a whole number
    page: Number.isInteger(page) && page > 1 ? page : 1,
  };
}

/** View, search, year and page, kept in the URL (e.g. ?view=favourites&search=crew&page=2) so they survive a refresh. */
export function useLaunchFilters() {
  const [filters, setFilters] = useState(readFiltersFromUrl);

  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.view === 'favourites') {
      params.set('view', filters.view);
    }
    if (filters.search) {
      params.set('search', filters.search);
    }
    if (filters.year) {
      params.set('year', String(filters.year));
    }
    if (filters.page > 1) {
      params.set('page', String(filters.page));
    }
    const query = params.toString();
    // replaceState, so Back doesn't step through every filter change
    window.history.replaceState(
      null,
      '',
      query ? `?${query}` : window.location.pathname,
    );
  }, [filters]);

  function updateFilters(changes: Partial<UrlFilters>) {
    setFilters((current) => {
      const next = { ...current, ...changes };
      // A new view, search or year starts again at page 1
      if (
        next.view !== current.view ||
        next.search !== current.search ||
        next.year !== current.year
      ) {
        next.page = 1;
      }
      return next;
    });
  }

  return [filters, updateFilters] as const;
}
