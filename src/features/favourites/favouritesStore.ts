import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { Launch } from '../launches/types';

interface FavouritesState {
  /** Newest first. A snapshot of each launch, so the Favourites tab needs no API calls */
  favourites: Launch[];
  toggleFavourite: (launch: Launch) => void;
}

export const useFavouritesStore = create<FavouritesState>()(
  // Saved in localStorage, so favourites survive a refresh
  persist(
    (set) => ({
      favourites: [],
      toggleFavourite: (launch) =>
        set((state) => ({
          favourites: state.favourites.some(({ id }) => id === launch.id)
            ? state.favourites.filter(({ id }) => id !== launch.id)
            : [launch, ...state.favourites],
        })),
    }),
    { name: 'launch-explorer-favourites' },
  ),
);
