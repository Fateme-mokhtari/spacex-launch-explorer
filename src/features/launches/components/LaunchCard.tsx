import { ImageOff, MapPin, Rocket } from 'lucide-react';
import { useId } from 'react';

import { ImageWithFallback } from '../../../components/ImageWithFallback';
import { FavouriteButton } from '../../favourites/FavouriteButton';
import type { Launch } from '../types';
import { StatusBadge } from './StatusBadge';

type Props = {
  launch: Launch;
};

export function LaunchCard({ launch }: Props) {
  const titleId = useId();

  return (
    <article
      aria-labelledby={titleId}
      className="flex flex-col gap-3.5 rounded-[20px] border border-border bg-surface p-4"
    >
      <div className="flex items-center gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border-strong bg-muted-surface">
          <ImageWithFallback
            src={launch.patchUrl}
            // Decorative: the mission name is right next to it
            alt=""
            loading="lazy"
            className="size-full object-contain"
            fallback={<Rocket size={20} strokeWidth={1.6} />}
          />
        </span>
        <div className="min-w-0 flex-1">
          <h2
            id={titleId}
            title={launch.missionName}
            className="mb-1 truncate text-[17px] leading-[1.3] font-semibold"
          >
            {launch.missionName}
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-[13px] text-text-muted">{launch.year}</span>
            <StatusBadge status={launch.status} />
          </div>
        </div>
        <FavouriteButton launch={launch} />
      </div>

      <div className="aspect-video overflow-hidden rounded-[14px] bg-muted-surface">
        <ImageWithFallback
          src={launch.imageUrl}
          alt={`${launch.missionName} launch`}
          loading="lazy"
          className="size-full object-cover"
          fallback={
            // An icon, so a missing photo doesn't look like one still loading
            <span className="flex size-full items-center justify-center text-text-muted">
              <ImageOff size={24} strokeWidth={1.6} />
            </span>
          }
        />
      </div>

      <p className="flex items-center gap-1.5 text-[13px] text-text-muted">
        <MapPin size={15} strokeWidth={1.8} className="shrink-0" />
        <span className="truncate" title={launch.location ?? undefined}>
          {launch.location ?? 'Unknown location'}
        </span>
      </p>
    </article>
  );
}
