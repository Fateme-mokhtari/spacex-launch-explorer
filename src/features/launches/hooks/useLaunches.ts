import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { getLaunches, type LaunchFilters } from '../../../api/launches';

export function useLaunches(
  { search, year, page }: LaunchFilters,
  { enabled }: { enabled: boolean },
) {
  // Only what the request uses, so the cache key has nothing else in it
  const filters = { search, year, page };
  return useQuery({
    queryKey: ['launches', filters],
    queryFn: ({ signal }) => getLaunches(filters, signal),
    // Keep showing the current results while the new ones load
    placeholderData: keepPreviousData,
    enabled,
  });
}
