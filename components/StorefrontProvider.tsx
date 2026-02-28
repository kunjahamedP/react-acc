'use client';
import { ApolloNextAppProvider } from '@apollo/client-integration-nextjs';
import { ReactNode } from 'react';
import { getClient } from 'services/dataService.client';

/**
 * StorefrontProvider wraps client components with Apollo Client context.
 * This provider enables the use of Apollo React hooks (useQuery, useSuspenseQuery, useMutation, etc.)
 * in client components throughout the application tree.
 *
 * The provider uses the singleton client from apollo-client.ts to ensure
 * cache consistency across the entire application.
 *
 * @param children - React nodes to be wrapped with Apollo Client context
 */
export function StorefrontProvider({ children }: { children: ReactNode }) {
  return (
    <ApolloNextAppProvider makeClient={getClient}>
      {children}
    </ApolloNextAppProvider>
  );
}
