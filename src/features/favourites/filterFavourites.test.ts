import { describe, expect, it } from 'vitest';

import type { Launch } from '../launches/types';
import { filterFavourites } from './filterFavourites';

function makeLaunch(missionName: string, year: number): Launch {
  return {
    id: missionName,
    missionName,
    year,
    status: { label: 'Success', outcome: 'success' },
    patchUrl: null,
    imageUrl: null,
    location: null,
  };
}

const crew9 = makeLaunch('Crew-9', 2024);
const crew8 = makeLaunch('Crew-8', 2024);
const nrol53 = makeLaunch('NROL-53', 2026);
const favourites = [crew9, crew8, nrol53];

function missionNames(filters: { search?: string; year?: number }) {
  return filterFavourites(favourites, {
    search: '',
    page: 1,
    ...filters,
  }).launches.map((launch) => launch.missionName);
}

describe('filterFavourites', () => {
  it('returns every favourite without a search or year', () => {
    expect(missionNames({})).toEqual(['Crew-9', 'Crew-8', 'NROL-53']);
  });

  it('finds the search in the mission name, ignoring case', () => {
    expect(missionNames({ search: 'crew' })).toEqual(['Crew-9', 'Crew-8']);
  });

  it('needs every word of the search, in any order', () => {
    expect(missionNames({ search: '9 crew' })).toEqual(['Crew-9']);
  });

  it('filters by launch year', () => {
    expect(missionNames({ year: 2026 })).toEqual(['NROL-53']);
  });

  it('returns one page of 12 and the total count', () => {
    const many = Array.from({ length: 13 }, (_, index) =>
      makeLaunch(`Starlink ${index + 1}`, 2025),
    );

    const page2 = filterFavourites(many, { search: '', page: 2 });

    expect(page2.launches.map((launch) => launch.missionName)).toEqual([
      'Starlink 13',
    ]);
    expect(page2.totalCount).toBe(13);
  });
});
