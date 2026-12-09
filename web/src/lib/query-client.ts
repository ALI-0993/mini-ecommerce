import { QueryClient, isServer } from '@tanstack/react-query';
import { ApiError } from './api-client';

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000, // avoids refetching right after server-side prefetch
        refetchOnWindowFocus: false,
        // Don't retry 4xx errors: retrying a 404 or 400 will never succeed
        retry: (failureCount, error) => {
          if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
          return failureCount < 2;
        },
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

// Server: new client per request (never share data between users).
// Browser: one client for the whole session.
export function getQueryClient() {
  if (isServer) return makeQueryClient();
  return (browserQueryClient ??= makeQueryClient());
}