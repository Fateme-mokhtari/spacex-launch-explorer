import { mapLaunch } from '../features/launches/mapLaunch';
import type { Launch } from '../features/launches/types';
import type { ApiLaunch, ApiPaginatedResponse } from './types';

// Set VITE_API_BASE_URL in .env.local to use another server, e.g. the dev server
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://ll.thespacedevs.com/2.2.0';

export const PAGE_SIZE = 12;

export interface LaunchPage {
  launches: Launch[];
  /** Launches that match, across all pages */
  totalCount: number;
}

/** The latest SpaceX launches up to now, newest first. */
export async function getLaunches(signal?: AbortSignal): Promise<LaunchPage> {
  const params = new URLSearchParams({
    // Launch service provider
    lsp__name: 'SpaceX',
    // The only mode that includes mission patches
    mode: 'detailed',
    net__lte: new Date().toISOString(),
    ordering: '-net',
    limit: String(PAGE_SIZE),
  });

  const response = await fetch(`${API_BASE_URL}/launch/?${params.toString()}`, {
    signal,
  });
  if (!response.ok) {
    throw new Error(`Could not load launches (HTTP ${response.status})`);
  }

  const data = (await response.json()) as ApiPaginatedResponse<ApiLaunch>;
  // Mapped before caching
  return { launches: data.results.map(mapLaunch), totalCount: data.count };
}
