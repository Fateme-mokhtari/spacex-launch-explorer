import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Pagination } from './Pagination';

function renderPagination(page: number, pageCount: number) {
  const onPageChange = vi.fn<(page: number) => void>();
  render(
    <Pagination
      page={page}
      pageCount={pageCount}
      onPageChange={onPageChange}
    />,
  );
  return onPageChange;
}

/** The page numbers and gaps as shown, e.g. "1 … 9 10 11 … 20" */
function shownItems() {
  return (
    screen
      // hidden: the "…" gaps are hidden from screen readers
      .getAllByRole('listitem', { hidden: true })
      .slice(1, -1) // without the Previous and Next arrows
      .map((item) => item.textContent)
      .join(' ')
  );
}

describe('Pagination', () => {
  it.each([
    { page: 1, pageCount: 20, shown: '1 2 … 20' },
    { page: 10, pageCount: 20, shown: '1 … 9 10 11 … 20' },
    { page: 20, pageCount: 20, shown: '1 … 19 20' },
    // A gap of one page shows that page instead of "…"
    { page: 4, pageCount: 20, shown: '1 2 3 4 5 … 20' },
    { page: 17, pageCount: 20, shown: '1 … 16 17 18 19 20' },
    { page: 3, pageCount: 5, shown: '1 2 3 4 5' },
  ])(
    'shows "$shown" on page $page of $pageCount',
    ({ page, pageCount, shown }) => {
      renderPagination(page, pageCount);

      expect(shownItems()).toBe(shown);
      expect(
        screen.getByRole('button', { name: `Page ${page}` }),
      ).toHaveAttribute('aria-current', 'page');
    },
  );

  it('disables Previous on the first page', () => {
    renderPagination(1, 3);

    expect(
      screen.getByRole('button', { name: 'Previous page' }),
    ).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeEnabled();
  });

  it.each([
    { page: 3, case: 'on the last page' },
    { page: 5, case: 'past the last page' },
  ])('disables Next $case', ({ page }) => {
    renderPagination(page, 3);

    expect(screen.getByRole('button', { name: 'Previous page' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
  });

  it('reports the page that was clicked', async () => {
    const user = userEvent.setup();
    const onPageChange = renderPagination(5, 20);

    await user.click(screen.getByRole('button', { name: 'Page 20' }));
    await user.click(screen.getByRole('button', { name: 'Previous page' }));
    await user.click(screen.getByRole('button', { name: 'Next page' }));

    expect(onPageChange.mock.calls).toEqual([[20], [4], [6]]);
  });
});
