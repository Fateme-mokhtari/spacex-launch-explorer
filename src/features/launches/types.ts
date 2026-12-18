/** The launch model the UI uses, built by mapLaunch. */
export interface Launch {
  id: string;
  missionName: string;
  /** In UTC, like the API's year filter */
  year: number;
  /** The API's own status label, e.g. "Success" or "Partial Failure" */
  status: string;
  patchUrl: string | null;
  imageUrl: string | null;
  location: string | null;
}
