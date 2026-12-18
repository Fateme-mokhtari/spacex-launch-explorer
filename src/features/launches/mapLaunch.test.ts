import { describe, expect, it } from 'vitest';

import type { ApiLaunch } from '../../api/types';
import { mapLaunch } from './mapLaunch';

// Based on a real launch (NROL-53), trimmed to the fields the app uses
const apiLaunch: ApiLaunch = {
  id: '8fca9e92-5fe8-405e-8713-a4c9ccff9c95',
  name: 'Falcon 9 Block 5 | NROL-53',
  net: '2026-12-11T14:00:00Z',
  status: { id: 3, abbrev: 'Success' },
  image: 'https://example.com/nrol-53.jpg',
  mission: { name: 'NROL-53' },
  mission_patches: [{ image_url: 'https://example.com/nrol-53-patch.png' }],
  pad: { location: { name: 'Vandenberg SFB, CA, USA' } },
};

describe('mapLaunch', () => {
  it('maps an API launch to the app model', () => {
    expect(mapLaunch(apiLaunch)).toEqual({
      id: '8fca9e92-5fe8-405e-8713-a4c9ccff9c95',
      missionName: 'NROL-53',
      year: 2026,
      status: { label: 'Success', outcome: 'success' },
      patchUrl: 'https://example.com/nrol-53-patch.png',
      imageUrl: 'https://example.com/nrol-53.jpg',
      location: 'Vandenberg SFB, CA, USA',
    });
  });

  it('returns null for a launch with no image or patch', () => {
    const launch = mapLaunch({
      ...apiLaunch,
      image: null,
      mission_patches: [],
    });

    expect(launch.imageUrl).toBeNull();
    expect(launch.patchUrl).toBeNull();
  });

  it('shows the first patch when there are several', () => {
    const launch = mapLaunch({
      ...apiLaunch,
      mission_patches: [
        { image_url: 'https://example.com/nasa-patch.png' },
        { image_url: 'https://example.com/spacex-patch.png' },
      ],
    });

    expect(launch.patchUrl).toBe('https://example.com/nasa-patch.png');
  });

  it.each([
    ['no pad', null],
    ['no location', { location: null }],
    ['a location without a name', { location: {} }],
  ])('returns null as the location for %s', (_, pad) => {
    expect(mapLaunch({ ...apiLaunch, pad }).location).toBeNull();
  });

  it('uses the launch name when the mission is missing', () => {
    expect(mapLaunch({ ...apiLaunch, mission: null }).missionName).toBe(
      'Falcon 9 Block 5 | NROL-53',
    );
  });

  it('takes the year in UTC', () => {
    // Already January 1, 2020 in Amsterdam
    const launch = mapLaunch({ ...apiLaunch, net: '2019-12-31T23:30:00Z' });

    expect(launch.year).toBe(2019);
  });

  it('shows a missing status as "Unknown" and not final', () => {
    expect(mapLaunch({ ...apiLaunch, status: null }).status).toEqual({
      label: 'Unknown',
      outcome: 'pending',
    });
  });

  // Every status the API lists, plus an id it might add later
  it.each([
    [1, 'Go', 'pending'],
    [2, 'TBD', 'pending'],
    [3, 'Success', 'success'],
    [4, 'Failure', 'failure'],
    [5, 'Hold', 'pending'],
    [6, 'In Flight', 'pending'],
    [7, 'Partial Failure', 'partial-failure'],
    [8, 'TBC', 'pending'],
    [99, 'A new status', 'pending'],
  ])('shows status %i as "%s" with the %s outcome', (id, abbrev, outcome) => {
    const launch = mapLaunch({ ...apiLaunch, status: { id, abbrev } });

    expect(launch.status).toEqual({ label: abbrev, outcome });
  });
});
