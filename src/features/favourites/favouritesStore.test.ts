import { beforeEach, describe, expect, it } from 'vitest';

import type { Launch } from '../launches/types';
import { useFavouritesStore } from './favouritesStore';

const STORAGE_KEY = 'launch-explorer-favourites';

function makeLaunch(id: string, missionName: string): Launch {
  return {
    id,
    missionName,
    year: 2024,
    status: { label: 'Success', outcome: 'success' },
    patchUrl: null,
    imageUrl: null,
    location: null,
  };
}

const crew9 = makeLaunch('crew-9', 'Crew-9');
const nrol53 = makeLaunch('nrol-53', 'NROL-53');

describe('useFavouritesStore', () => {
  beforeEach(() => {
    useFavouritesStore.setState({ favourites: [] });
    localStorage.clear();
  });

  it('adds launches, newest first', () => {
    const { toggleFavourite } = useFavouritesStore.getState();

    toggleFavourite(crew9);
    toggleFavourite(nrol53);

    expect(useFavouritesStore.getState().favourites).toEqual([nrol53, crew9]);
  });

  it('removes a launch that is already a favourite', () => {
    const { toggleFavourite } = useFavouritesStore.getState();

    toggleFavourite(crew9);
    toggleFavourite(nrol53);
    toggleFavourite(crew9);

    expect(useFavouritesStore.getState().favourites).toEqual([nrol53]);
  });

  it('saves favourites in localStorage', () => {
    useFavouritesStore.getState().toggleFavourite(crew9);

    expect(localStorage.getItem(STORAGE_KEY)).toContain('"id":"crew-9"');
  });

  it('loads the saved favourites again, as after a refresh', async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ state: { favourites: [crew9] }, version: 0 }),
    );

    await useFavouritesStore.persist.rehydrate();

    expect(useFavouritesStore.getState().favourites).toEqual([crew9]);
  });
});
