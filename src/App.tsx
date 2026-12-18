import { ErrorBoundary } from 'react-error-boundary';

import { Header } from './components/Header';
import { StateMessage } from './components/StateMessage';
import { useFavouritesStore } from './features/favourites/favouritesStore';
import {
  useLaunchFilters,
  type LaunchView,
} from './features/launches/hooks/useLaunchFilters';
import { LaunchesPage } from './features/launches/LaunchesPage';

export function App() {
  const [filters, updateFilters] = useLaunchFilters();
  const favouriteCount = useFavouritesStore((state) => state.favourites.length);

  function changeView(view: LaunchView) {
    if (view !== filters.view) {
      // Each tab opens with no search or year, so Favourites shows every saved launch
      updateFilters({ view, search: '', year: undefined });
    }
  }

  return (
    <>
      <Header
        view={filters.view}
        favouriteCount={favouriteCount}
        onViewChange={changeView}
      />
      <main className="mx-auto max-w-[1200px] px-4 pt-10 pb-12 sm:px-8">
        <ErrorBoundary
          fallback={
            <StateMessage
              role="alert"
              title="Something went wrong"
              message="An unexpected error stopped the page."
              actionLabel="Reload page"
              onAction={() => window.location.reload()}
            />
          }
        >
          <LaunchesPage
            // A new tab starts fresh, so the search box empties too
            key={filters.view}
            filters={filters}
            onFiltersChange={updateFilters}
            onViewChange={changeView}
          />
        </ErrorBoundary>
      </main>
    </>
  );
}
