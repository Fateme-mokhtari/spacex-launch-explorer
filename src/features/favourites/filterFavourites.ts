import {
  PAGE_SIZE,
  type LaunchFilters,
  type LaunchPage,
} from '../../api/launches';
import type { Launch } from '../launches/types';

/** Search, year and page applied to the saved favourites, like the API does for all launches. */
export function filterFavourites(
  favourites: Launch[],
  { search, year, page }: LaunchFilters,
): LaunchPage {
  // Every word must be in the mission name, in any order, as in the API's search
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = favourites.filter(
    (launch) =>
      words.every((word) => launch.missionName.toLowerCase().includes(word)) &&
      (!year || launch.year === year),
  );
  const start = (page - 1) * PAGE_SIZE;
  return {
    launches: matches.slice(start, start + PAGE_SIZE),
    totalCount: matches.length,
  };
}
