import type { ApiLaunch } from '../../api/types';
import type { Launch, LaunchOutcome } from './types';

// Every status listed at /2.2.0/config/launchstatus/, by id
const OUTCOME_BY_STATUS_ID: Record<number, LaunchOutcome> = {
  1: 'pending', // Go
  2: 'pending', // TBD
  3: 'success', // Success
  4: 'failure', // Failure
  5: 'pending', // Hold
  6: 'pending', // In Flight
  7: 'partial-failure', // Partial Failure
  8: 'pending', // TBC
};

/** Converts an API launch to the small Launch model the UI uses. */
export function mapLaunch(launch: ApiLaunch): Launch {
  return {
    id: launch.id,
    // The full launch name ("Rocket | Mission") if the API has no mission
    missionName: launch.mission?.name ?? launch.name,
    year: new Date(launch.net).getUTCFullYear(),
    status: {
      label: launch.status?.abbrev ?? 'Unknown',
      // A status id the API adds later counts as not final
      outcome:
        (launch.status && OUTCOME_BY_STATUS_ID[launch.status.id]) ?? 'pending',
    },
    // Some launches have two patches: show the first
    patchUrl: launch.mission_patches[0]?.image_url ?? null,
    imageUrl: launch.image,
    location: launch.pad?.location?.name ?? null,
  };
}
