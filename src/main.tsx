import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import './index.css';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { isRateLimitError } from './api/launches';
import { App } from './App';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Launch data changes rarely and the API allows 15 requests per hour,
      // so loaded results are reused for 10 minutes
      staleTime: 10 * 60 * 1000,
      // Also keep pages nobody is viewing for those 10 minutes; the default drops them after 5
      gcTime: 10 * 60 * 1000,
      // Up to 3 retries like the default, but none for a rate limit: it won't lift within seconds
      retry: (failureCount, error) =>
        !isRateLimitError(error) && failureCount < 3,
      refetchOnWindowFocus: false,
    },
  },
});

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element #root not found in index.html');
}

createRoot(rootElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
