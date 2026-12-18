import { ChevronLeft, ChevronRight } from 'lucide-react';

// 40 px on phones, so 9 items fit in a 375 px wide screen
const BUTTON_CLASSES =
  'flex size-10 items-center justify-center rounded-xl text-sm sm:size-11';
const ARROW_CLASSES = `${BUTTON_CLASSES} enabled:cursor-pointer enabled:hover:bg-muted-surface disabled:opacity-40`;

/**
 * The first and last page, and the current page with its neighbours.
 * null stands for a "…" gap.
 */
function getPageItems(page: number, pageCount: number) {
  const items: (number | null)[] = [];
  for (let n = 1; n <= pageCount; n++) {
    const isShown = n === 1 || n === pageCount || Math.abs(n - page) <= 1;
    // A gap of only one page shows that page: "…" would take its place anyway
    const isOnlyPageInGap =
      Math.abs(n - page) === 2 && (n === 2 || n === pageCount - 1);
    if (isShown || isOnlyPageInGap) {
      items.push(n);
    } else if (items.at(-1) !== null) {
      items.push(null);
    }
  }
  return items;
}

type Props = {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
};

export function Pagination({ page, pageCount, onPageChange }: Props) {
  return (
    <nav aria-label="Pages" className="text-text">
      <ul className="flex items-center gap-0.5 sm:gap-1">
        <li>
          <button
            type="button"
            aria-label="Previous page"
            disabled={page === 1}
            onClick={() => onPageChange(page - 1)}
            className={ARROW_CLASSES}
          >
            <ChevronLeft size={18} strokeWidth={1.8} />
          </button>
        </li>
        {getPageItems(page, pageCount).map((item, index) =>
          item === null ? (
            <li
              // At most two gaps, one before and one after the current page
              key={`gap-${index}`}
              aria-hidden="true"
              className="w-5 text-center text-text-muted"
            >
              …
            </li>
          ) : (
            <li key={item}>
              <button
                type="button"
                aria-label={`Page ${item}`}
                aria-current={item === page ? 'page' : undefined}
                onClick={() => onPageChange(item)}
                className={`${BUTTON_CLASSES} cursor-pointer ${item === page ? 'bg-text font-medium text-white' : 'hover:bg-muted-surface'}`}
              >
                {item}
              </button>
            </li>
          ),
        )}
        <li>
          <button
            type="button"
            aria-label="Next page"
            disabled={page === pageCount}
            onClick={() => onPageChange(page + 1)}
            className={ARROW_CLASSES}
          >
            <ChevronRight size={18} strokeWidth={1.8} />
          </button>
        </li>
      </ul>
    </nav>
  );
}
