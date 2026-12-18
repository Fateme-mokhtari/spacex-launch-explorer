import { ErrorBoundary } from 'react-error-boundary';

import { Header } from './components/Header';
import { StateMessage } from './components/StateMessage';
import { LaunchesPage } from './features/launches/LaunchesPage';

export function App() {
  return (
    <>
      <Header />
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
          <LaunchesPage />
        </ErrorBoundary>
      </main>
    </>
  );
}
