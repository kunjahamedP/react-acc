import { OperationVariables, TypedDocumentNode } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { DocumentNode } from 'graphql';
import { HeaderKeys } from 'utils/constants';

/**
 * A wrapper around Apollo's useQuery that automatically sets the context URL
 * from window.location for Litium Storefront queries.
 */
export function useStorefrontQuery<
  TData = any,
  TVariables extends OperationVariables = OperationVariables,
>(
  query: DocumentNode | TypedDocumentNode<TData, TVariables>,
  options?: useQuery.Options<TData, TVariables>
) {
  const contextUrl = typeof window !== 'undefined' ? window.location.href : '';

  const mergedOptions = {
    ...options,
    variables: {
      ...options?.variables,
      [HeaderKeys.CacheUrl]: contextUrl,
    } as TVariables,
    context: {
      ...options?.context,
      headers: {
        ...options?.context?.headers,
        [HeaderKeys.ContextUrl]: contextUrl,
      },
    },
  } as useQuery.Options<TData, TVariables>;

  return useQuery(query, mergedOptions);
}
