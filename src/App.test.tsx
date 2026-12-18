import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';

import type { ApiLaunch } from './api/types';
import { App } from './App';
import { useFavouritesStore } from './features/favourites/favouritesStore';
import { mapLaunch } from './features/launches/mapLaunch';

// Based on a real launch (NROL-53), trimmed to the fields the app uses
const nrol53: ApiLaunch = {
  id: '8fca9e92-5fe8-405e-8713-a4c9ccff9c95',
  name: 'Falcon 9 Block 5 | NROL-53',
  net: '2026-12-11T14:00:00Z',
  status: { id: 3, abbrev: 'Success' },
  image: 'https://example.com/nrol-53.jpg',
  mission: { name: 'NROL-53' },
  mission_patches: [{ image_url: 'https://example.com/nrol-53-patch.png' }],
  pad: { location: { name: 'Vandenberg SFB, CA, USA' } },
};

const crew9: ApiLaunch = {
  ...nrol53,
  id: 'crew-9',
  name: 'Falcon 9 Block 5 | Crew-9',
  net: '2024-09-28T17:17:21Z',
  image: 'https://example.com/crew-9.jpg',
  mission: { name: 'Crew-9' },
  mission_patches: [],
  pad: { location: { name: 'Cape Canaveral SFS, FL, USA' } },
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

/** A fake API with both launches above, filtered by search and year like the real one */
function fakeApi() {
  return vi.fn<typeof fetch>(async (input) => {
    const params = new URL(String(input)).searchParams;
    const search = params.get('search')?.toLowerCase();
    const from = params.get('net__gte');
    const to = params.get('net__lt');
    const results = [nrol53, crew9].filter(
      (launch) =>
        (!search || launch.name.toLowerCase().includes(search)) &&
        (!from || launch.net >= from) &&
        (!to || launch.net < to),
    );
    return jsonResponse({ count: results.length, results });
  });
}

/** A fake API with 30 launches on 3 pages: Crew-9 leads page 2, NROL-53 the others */
function pagedApi() {
  return vi.fn<typeof fetch>(async (input) => {
    const offset = Number(new URL(String(input)).searchParams.get('offset'));
    let results = offset === 12 ? [crew9] : [nrol53];
    // Like the real API: a page past the end has no results, but the same count
    if (offset >= 30) {
      results = [];
    }
    return jsonResponse({ count: 30, results });
  });
}

function lastRequestParams(fetchMock: Mock<typeof fetch>) {
  return new URL(String(fetchMock.mock.lastCall?.[0])).searchParams;
}

function renderApp() {
  // No retries, so a failed request shows the error straight away
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>,
  );
}

describe('App', () => {
  beforeEach(() => {
    // The filters live in the URL, so each test starts without any
    window.history.replaceState(null, '', '/');
    useFavouritesStore.setState({ favourites: [] });
    localStorage.clear();
  });

  it('loads SpaceX launches and shows each one as a card', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse({ count: 1, results: [nrol53] }));
    vi.stubGlobal('fetch', fetchMock);

    renderApp();

    expect(
      screen.getByRole('heading', { level: 1, name: 'SpaceX launches' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Loading launches…')).toBeInTheDocument();

    const card = await screen.findByRole('article', { name: 'NROL-53' });
    // Read out by screen readers
    expect(screen.getByRole('status')).toHaveTextContent(
      'Showing 1–1 of 1 launch',
    );
    expect(within(card).getByText('2026')).toBeInTheDocument();
    expect(within(card).getByText('Success')).toBeInTheDocument();
    expect(
      within(card).getByText('Vandenberg SFB, CA, USA'),
    ).toBeInTheDocument();
    expect(
      within(card).getByRole('img', { name: 'NROL-53 launch' }),
    ).toHaveAttribute('src', 'https://example.com/nrol-53.jpg');

    const url = new URL(String(fetchMock.mock.calls[0]?.[0]));
    expect(url.searchParams.get('lsp__name')).toBe('SpaceX');
    expect(url.searchParams.get('mode')).toBe('detailed');
    expect(url.searchParams.get('ordering')).toBe('-net');
  });

  it('shows a launch without a photo, patch or location', async () => {
    const launch = { ...nrol53, image: null, mission_patches: [], pad: null };
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(jsonResponse({ count: 1, results: [launch] })),
    );

    renderApp();

    const card = await screen.findByRole('article', { name: 'NROL-53' });
    expect(within(card).queryByRole('img')).not.toBeInTheDocument();
    expect(within(card).getByText('Unknown location')).toBeInTheDocument();
  });

  it('shows an error with a Retry button that loads the launches again', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse({}, 500))
      .mockResolvedValueOnce(jsonResponse({ count: 1, results: [nrol53] }));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();

    renderApp();

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Launches could not be loaded');

    await user.click(within(alert).getByRole('button', { name: 'Retry' }));

    expect(
      await screen.findByRole('article', { name: 'NROL-53' }),
    ).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('shows "Too many requests" when the rate limit is reached', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(
          jsonResponse({ detail: 'Request was throttled.' }, 429),
        ),
    );

    renderApp();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Too many requests',
    );
  });

  it('searches once typing stops, from 3 characters', async () => {
    const fetchMock = fakeApi();
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    renderApp();
    await screen.findByRole('article', { name: 'NROL-53' });
    const searchBox = screen.getByRole('searchbox', {
      name: 'Search by mission name',
    });

    await user.type(searchBox, 'Cr');
    // Past the 500 ms wait: 2 characters send no request
    await new Promise((resolve) => setTimeout(resolve, 600));
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await user.type(searchBox, 'ew');

    await waitFor(() =>
      expect(
        screen.queryByRole('article', { name: 'NROL-53' }),
      ).not.toBeInTheDocument(),
    );
    expect(screen.getByRole('article', { name: 'Crew-9' })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(lastRequestParams(fetchMock).get('search')).toBe('Crew');
    expect(window.location.search).toBe('?search=Crew');
  });

  it('filters by launch year', async () => {
    const fetchMock = fakeApi();
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    renderApp();
    await screen.findByRole('article', { name: 'NROL-53' });

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Year' }),
      '2024',
    );

    await waitFor(() =>
      expect(
        screen.queryByRole('article', { name: 'NROL-53' }),
      ).not.toBeInTheDocument(),
    );
    expect(screen.getByRole('article', { name: 'Crew-9' })).toBeInTheDocument();
    const params = lastRequestParams(fetchMock);
    expect(params.get('net__gte')).toBe('2024-01-01T00:00:00Z');
    expect(params.get('net__lt')).toBe('2025-01-01T00:00:00Z');
    expect(window.location.search).toBe('?year=2024');
  });

  it('restores the search and year from the URL after a refresh', async () => {
    window.history.replaceState(null, '', '/?search=Crew&year=2024');
    const fetchMock = fakeApi();
    vi.stubGlobal('fetch', fetchMock);

    renderApp();

    expect(
      await screen.findByRole('article', { name: 'Crew-9' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('searchbox', { name: 'Search by mission name' }),
    ).toHaveValue('Crew');
    expect(screen.getByRole('combobox', { name: 'Year' })).toHaveValue('2024');
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(lastRequestParams(fetchMock).get('search')).toBe('Crew');
  });

  it('shows an empty state whose Clear filters button shows every launch again', async () => {
    vi.stubGlobal('fetch', fakeApi());
    const user = userEvent.setup();
    renderApp();
    await screen.findByRole('article', { name: 'NROL-53' });
    const searchBox = screen.getByRole('searchbox', {
      name: 'Search by mission name',
    });

    await user.type(searchBox, 'Apollo');

    expect(
      await screen.findByText('No launches match your search'),
    ).toBeInTheDocument();

    // Clear right after typing, while that search is still waiting to run
    await user.type(searchBox, 's');
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));

    expect(
      await screen.findByRole('article', { name: 'NROL-53' }),
    ).toBeInTheDocument();
    // Past the 500 ms wait: the old search doesn't come back
    await new Promise((resolve) => setTimeout(resolve, 600));
    expect(searchBox).toHaveValue('');
    expect(window.location.search).toBe('');
    expect(
      screen.getByRole('article', { name: 'NROL-53' }),
    ).toBeInTheDocument();
  });

  it('pages through launches and keeps the page in the URL', async () => {
    const fetchMock = pagedApi();
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    renderApp();
    await screen.findByRole('article', { name: 'NROL-53' });
    expect(screen.getByText('Showing 1–12 of 30 launches')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Page 2' }));

    expect(
      await screen.findByRole('article', { name: 'Crew-9' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Showing 13–24 of 30 launches'),
    ).toBeInTheDocument();
    expect(lastRequestParams(fetchMock).get('offset')).toBe('12');
    expect(window.location.search).toBe('?page=2');
    // Keyboard and screen reader users continue at the top of the new page
    expect(screen.getByRole('region', { name: 'Launches' })).toHaveFocus();
  });

  it('opens the page from the URL and goes back to page 1 when the year changes', async () => {
    window.history.replaceState(null, '', '/?page=2');
    const fetchMock = pagedApi();
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    renderApp();

    expect(
      await screen.findByRole('article', { name: 'Crew-9' }),
    ).toBeInTheDocument();
    expect(lastRequestParams(fetchMock).get('offset')).toBe('12');

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Year' }),
      '2026',
    );

    expect(
      await screen.findByRole('article', { name: 'NROL-53' }),
    ).toBeInTheDocument();
    expect(lastRequestParams(fetchMock).get('offset')).toBe('0');
    expect(window.location.search).toBe('?year=2026');
  });

  it('saves a favourite and filters the Favourites tab without API calls', async () => {
    window.history.replaceState(null, '', '/?year=2024');
    const fetchMock = fakeApi();
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    renderApp();
    const card = await screen.findByRole('article', { name: 'Crew-9' });

    await user.click(
      within(card).getByRole('button', { name: 'Favourite Crew-9' }),
    );
    expect(
      within(card).getByRole('button', { name: 'Favourite Crew-9' }),
    ).toHaveAttribute('aria-pressed', 'true');

    // The new tab opens without the year
    await user.click(screen.getByRole('button', { name: 'Favourites · 1' }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Favourites' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Year' })).toHaveValue('');
    expect(window.location.search).toBe('?view=favourites');
    expect(screen.getByRole('article', { name: 'Crew-9' })).toBeInTheDocument();

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Year' }),
      '2026',
    );
    expect(
      screen.getByText('No launches match your search'),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));

    await user.click(screen.getByRole('button', { name: 'Favourite Crew-9' }));
    expect(screen.getByText('No favourites yet')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Favourites · 0' }),
    ).toBeInTheDocument();
    // Only the first page of all launches was loaded
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('shows saved favourites after a refresh without calling the API', () => {
    window.history.replaceState(null, '', '/?view=favourites');
    useFavouritesStore.setState({ favourites: [mapLaunch(crew9)] });
    const fetchMock = fakeApi();
    vi.stubGlobal('fetch', fetchMock);

    renderApp();

    expect(screen.getByRole('article', { name: 'Crew-9' })).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('moves a page past the end, e.g. from an old link, to the last page', async () => {
    window.history.replaceState(null, '', '/?page=99');
    const fetchMock = pagedApi();
    vi.stubGlobal('fetch', fetchMock);

    renderApp();

    expect(
      await screen.findByRole('article', { name: 'NROL-53' }),
    ).toBeInTheDocument();
    expect(window.location.search).toBe('?page=3');
    expect(lastRequestParams(fetchMock).get('offset')).toBe('24');
    expect(screen.getByRole('status')).toHaveTextContent(
      'Showing 25–30 of 30 launches',
    );
  });

  it('goes to the last page when the only favourite on a page is removed', async () => {
    // 13 favourites: 12 on page 1, the 13th alone on page 2
    const favourites = Array.from({ length: 13 }, (_, index) => ({
      ...mapLaunch(nrol53),
      id: `launch-${index + 1}`,
      missionName: `Starlink ${index + 1}`,
    }));
    useFavouritesStore.setState({ favourites });
    window.history.replaceState(null, '', '/?view=favourites&page=2');
    vi.stubGlobal('fetch', fakeApi());
    const user = userEvent.setup();
    renderApp();

    await user.click(
      screen.getByRole('button', { name: 'Favourite Starlink 13' }),
    );

    expect(screen.getAllByRole('article')).toHaveLength(12);
    expect(screen.getByRole('status')).toHaveTextContent(
      'Showing 1–12 of 12 launches',
    );
    expect(window.location.search).toBe('?view=favourites');
  });
});
