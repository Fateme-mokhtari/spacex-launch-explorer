// Raw Launch Library 2 (v2.2.0) response types, with only the fields the app
// uses. Nullable and optional fields follow the API's schema (/2.2.0/schema/).

export interface ApiPaginatedResponse<T> {
  count: number;
  results: T[];
}

export interface ApiLaunch {
  id: string;
  /** "Rocket | Mission", e.g. "Falcon 9 Block 5 | NROL-53" */
  name: string;
  /** Launch date and time in UTC ("no earlier than") */
  net: string;
  status: { id: number; abbrev: string } | null;
  image: string | null;
  mission: { name: string } | null;
  /** Only included with `mode=detailed`. Can be empty or hold several patches. */
  mission_patches: { image_url: string }[];
  pad: { location: { name?: string } | null } | null;
}
