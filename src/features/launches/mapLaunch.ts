import type { ApiLaunch } from '../../api/types';
import type { Launch } from './types';

/** Converts an API launch to the small Launch model the UI uses. */
export function mapLaunch(launch: ApiLaunch): Launch {
  return {
    id: launch.id,
    // The full launch name ("Rocket | Mission") if the API has no mission
    missionName: launch.mission?.name ?? launch.name,
    year: new Date(launch.net).getUTCFullYear(),
    status: launch.status?.abbrev ?? 'Unknown',
    // Some launches have two patches, e.g. NASA's and SpaceX's: show the first
    patchUrl: launch.mission_patches[0]?.image_url ?? null,
    imageUrl: launch.image,
    location: launch.pad?.location?.name ?? null,
  };
}
