import { PAGE_SIZE } from '../../../api/launches';
import type { Launch } from '../types';
import { LaunchCard } from './LaunchCard';

// 1 column on phones, 2 on tablets, 3 on desktop
const GRID_CLASSES = 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3';

type Props = {
  launches: Launch[];
};

export function LaunchGrid({ launches }: Props) {
  return (
    <ul className={GRID_CLASSES}>
      {launches.map((launch) => (
        <li key={launch.id}>
          <LaunchCard launch={launch} />
        </li>
      ))}
    </ul>
  );
}

export function LaunchGridSkeleton() {
  return (
    <>
      {/* <output> is a status message: screen readers read it, the grey cards are hidden from them */}
      <output className="sr-only">Loading launches…</output>
      <ul
        aria-hidden="true"
        className={`${GRID_CLASSES} motion-safe:animate-pulse`}
      >
        {Array.from({ length: PAGE_SIZE }, (_, index) => (
          <li
            key={index}
            className="flex flex-col gap-3.5 rounded-[20px] border border-border bg-surface p-4"
          >
            <div className="flex items-center gap-3">
              <div className="size-11 rounded-full bg-muted-surface" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-3/4 rounded bg-muted-surface" />
                <div className="h-3.5 w-1/3 rounded bg-muted-surface" />
              </div>
            </div>
            <div className="aspect-video rounded-[14px] bg-muted-surface" />
            <div className="h-3.5 w-1/2 rounded bg-muted-surface" />
          </li>
        ))}
      </ul>
    </>
  );
}
