import { Heart } from 'lucide-react';

import type { Launch } from '../launches/types';
import { useFavouritesStore } from './favouritesStore';

type Props = {
  launch: Launch;
};

export function FavouriteButton({ launch }: Props) {
  const isFavourite = useFavouritesStore((state) =>
    state.favourites.some(({ id }) => id === launch.id),
  );
  const toggleFavourite = useFavouritesStore((state) => state.toggleFavourite);

  return (
    <button
      type="button"
      // A fixed name with aria-pressed: screen readers say "pressed" when it's saved
      aria-label={`Favourite ${launch.missionName}`}
      aria-pressed={isFavourite}
      onClick={() => toggleFavourite(launch)}
      className="-mt-1.5 -mr-1.5 flex size-11 shrink-0 cursor-pointer items-center justify-center self-start rounded-full hover:bg-muted-surface"
    >
      <Heart
        size={20}
        strokeWidth={1.8}
        className={
          isFavourite ? 'fill-favourite text-favourite' : 'text-text-muted'
        }
      />
    </button>
  );
}
