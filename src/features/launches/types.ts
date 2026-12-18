/** A launch's result. "pending" means not final yet, e.g. Go, TBD or In Flight. */
export type LaunchOutcome =
  'success' | 'partial-failure' | 'failure' | 'pending';

/** The launch model the UI uses, built by mapLaunch. */
export interface Launch {
  id: string;
  missionName: string;
  /** In UTC, like the API's year filter */
  year: number;
  status: {
    /** The API's own label, e.g. "Success" or "Partial Failure" */
    label: string;
    /** Picks the badge colour */
    outcome: LaunchOutcome;
  };
  patchUrl: string | null;
  imageUrl: string | null;
  location: string | null;
}
