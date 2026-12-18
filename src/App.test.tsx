import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { ApiLaunch } from './api/types';
import { App } from './App';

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

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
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
  it('loads SpaceX launches and shows each one as a card', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse({ count: 1, results: [nrol53] }));
    vi.stubGlobal('fetch', fetchMock);

    renderApp();

    expect(
      screen.getByRole('heading', { level: 1, name: 'SpaceX launches' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Loading launches');

    const card = await screen.findByRole('article', { name: 'NROL-53' });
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
});
