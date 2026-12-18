import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { getLaunches, type LaunchFilters } from '../../../api/launches';

export function useLaunches(filters: LaunchFilters) {
  return useQuery({
    queryKey: ['launches', filters],
    queryFn: ({ signal }) => getLaunches(filters, signal),
    // Keep showing the current results while the new ones load
    placeholderData: keepPreviousData,
  });
}
