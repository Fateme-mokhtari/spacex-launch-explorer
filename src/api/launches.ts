import { mapLaunch } from '../features/launches/mapLaunch';
import type { Launch } from '../features/launches/types';
import type { ApiLaunch, ApiPaginatedResponse } from './types';

// Set VITE_API_BASE_URL in .env.local to use another server, e.g. the dev server
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://ll.thespacedevs.com/2.2.0';

export const PAGE_SIZE = 12;

export interface LaunchFilters {
  search: string;
  year?: number;
  /** Starts at 1 */
  page: number;
}

export interface LaunchPage {
  launches: Launch[];
  /** Launches that match, across all pages */
  totalCount: number;
}

/** The latest SpaceX launches up to now, newest first. */
export async function getLaunches(
  { search, year, page }: LaunchFilters,
  signal?: AbortSignal,
): Promise<LaunchPage> {
  const params = new URLSearchParams({
    // Launch service provider
    lsp__name: 'SpaceX',
    // The only mode that includes mission patches
    mode: 'detailed',
    net__lte: new Date().toISOString(),
    ordering: '-net',
    limit: String(PAGE_SIZE),
    offset: String((page - 1) * PAGE_SIZE),
  });
  if (search) {
    params.set('search', search);
  }
  if (year) {
    params.set('net__gte', `${year}-01-01T00:00:00Z`);
    params.set('net__lt', `${year + 1}-01-01T00:00:00Z`);
  }

  const response = await fetch(`${API_BASE_URL}/launch/?${params.toString()}`, {
    signal,
  });
  if (!response.ok) {
    // The status as the cause lets isRateLimitError tell a rate limit from other
    // errors. `cause` usually holds the original error, but a number is enough here.
    throw new Error(`Could not load launches (HTTP ${response.status})`, {
      cause: response.status,
    });
  }

  const data = (await response.json()) as ApiPaginatedResponse<ApiLaunch>;
  // Mapped before caching
  return { launches: data.results.map(mapLaunch), totalCount: data.count };
}

/** HTTP 429: the limit of 15 requests per hour is reached */
export function isRateLimitError(error: Error) {
  return error.cause === 429;
}
