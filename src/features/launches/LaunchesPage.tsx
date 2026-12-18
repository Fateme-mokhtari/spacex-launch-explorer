import type { ReactNode } from 'react';

import { StateMessage } from '../../components/StateMessage';
import { LaunchGrid, LaunchGridSkeleton } from './components/LaunchGrid';
import { useLaunches } from './hooks/useLaunches';

export function LaunchesPage() {
  const { data, isError, isFetching, refetch } = useLaunches();

  let results: ReactNode;
  if (data) {
    results = <LaunchGrid launches={data.launches} />;
  } else if (isError && !isFetching) {
    results = (
      <StateMessage
        role="alert"
        title="Launches could not be loaded"
        message="Check your connection and try again."
        actionLabel="Retry"
        onAction={() => void refetch()}
      />
    );
  } else {
    // Also while Retry loads again, so the old error doesn't stay on screen
    results = <LaunchGridSkeleton />;
  }

  return (
    <>
      <h1 className="mb-1.5 font-display text-[40px] font-semibold tracking-[-0.02em]">
        SpaceX launches
      </h1>
      <p className="mb-7 text-text-muted">
        Browse every mission, from Falcon 1 to Starship.
      </p>
      {results}
    </>
  );
}
