import { ApolloLink, HttpLink } from '@apollo/client';
import { ApolloClient, InMemoryCache } from '@apollo/client-integration-nextjs';
import {
  InMemoryCacheConfig,
  createFragmentRegistry,
} from '@apollo/client/cache';
import {
  CombinedGraphQLErrors,
  ServerError,
  ServerParseError,
  UnconventionalError,
} from '@apollo/client/errors';
import { ErrorLink } from '@apollo/client/link/error';
import { print } from 'graphql';
import { ALL_BLOCK_TYPES_FRAGMENT } from 'operations/fragments/blocks/allBlockTypes';
import { BANNER_BLOCK_FRAGMENT } from 'operations/fragments/blocks/banner';
import { CART_FRAGMENT } from 'operations/fragments/cart';
import {
  CHECKOUT_FRAGMENT,
  ORDER_ADDRESS_FRAGMENT,
} from 'operations/fragments/checkout';
import {
  FIELD_METADATA_FRAGMENT,
  FIELD_VALUES_FRAGMENT,
} from 'operations/fragments/fields';
import { IMAGE_FRAGMENT } from 'operations/fragments/image';
import { METADATA_FRAGMENT } from 'operations/fragments/metadata';
import { NODE_ID } from 'operations/fragments/nodeId';
import { ORDER_FRAGMENT } from 'operations/fragments/order';
import { ORDER_DETAIL_FRAGMENT } from 'operations/fragments/orderDetail';
import { PRODUCT_FRAGMENT } from 'operations/fragments/products/product';
import { PRODUCT_CARD_FRAGMENT } from 'operations/fragments/products/productCard';
import {
  CATEGORY_SEARCH_RESULT_FRAGMENT,
  PAGE_SEARCH_RESULT_FRAGMENT,
  PRODUCT_SEARCH_RESULT_FRAGMENT,
} from 'operations/fragments/search';
import possibleTypes from 'possibleTypes.json';
import { map } from 'rxjs';
import { HeaderKeys } from 'utils/constants';

/**
 * Creates an Apollo Link that removes the HeaderKeys.CacheUrl from variables
 * before sending to the server (it's only used for client-side cache key generation).
 */
export function createStripCacheUrlLink() {
  return new ApolloLink((operation, forward) => {
    if (operation.variables && HeaderKeys.CacheUrl in operation.variables) {
      const { [HeaderKeys.CacheUrl]: _, ...restVariables } =
        operation.variables;
      operation.variables = restVariables;
    }
    return forward(operation);
  });
}

/**
 * Creates a field policy that uses context variables for cache key generation.
 *
 * @param fieldName - The name of the GraphQL field to create the policy for
 *
 * PROBLEM: Without custom keyArgs, Apollo caches all queries under the same key,
 * causing cache collisions where different pages/contexts return the same cached content.
 *
 * SOLUTION: Use a keyArgs function to extract __cacheUrl from query context variables
 * and generate unique cache keys per URL/context.
 *
 * Cache Key Format:
 * - Without fix: "ROOT_QUERY.{fieldName}" (collision - all queries share cache)
 * - With fix: "{fieldName}:https://example.com/page-1" (isolated per URL)
 *
 */
export function createContextualFieldPolicy(fieldName: string) {
  return {
    keyArgs: (args: any, context: any) => {
      // Extract __cacheUrl from the query variables
      const cacheUrl = context.variables?.[HeaderKeys.CacheUrl];
      if (cacheUrl) {
        return `${fieldName}:${cacheUrl}`;
      }
      // Fallback to default key if no URL provided
      // Only warn on client-side where shared cache can cause collisions
      if (typeof window !== 'undefined') {
        console.warn(
          `No __cacheUrl provided for ${fieldName} query. This may cause cache collisions.`
        );
      }
      return fieldName;
    },
  };
}

function createIsomorphLink() {
  const url =
    typeof window === 'undefined'
      ? new URL('/storefront.graphql', process.env.RUNTIME_LITIUM_SERVER_URL)
          .href
      : new URL('/storefront.graphql', window.location.origin).href;
  const httpLink = new HttpLink({
    uri: url,
    credentials: 'same-origin',
  });

  const errorLink = new ErrorLink((errorHandler) => {
    const { error, operation } = errorHandler;
    if (CombinedGraphQLErrors.is(error)) {
      const data = {
        query: print(operation.query),
        variables: operation.variables,
      };
      error.errors?.forEach(({ message, locations, path }: any) => {
        console.log(
          `[GraphQL error for url ${url}]: Message: ${message}, Location: ${JSON.stringify(
            locations
          )}, Path: ${JSON.stringify(path)} Variables: ${JSON.stringify(data.variables)}, Query: ${JSON.stringify(data.query)}`
        );
      });
    } else if (ServerError.is(error)) {
      // Handle server errors (HTTP errors)
      console.log(`Server returned status: ${error.statusCode}`);
    } else if (ServerParseError.is(error)) {
      // Handle parse errors
      console.log(`Failed to parse response: ${error.bodyText}`);
    } else if (UnconventionalError.is(error)) {
      // Handle unconventional errors
      console.log('Non-standard error:', error.cause);
    }
  });

  const stripCacheUrlLink = createStripCacheUrlLink();

  if (typeof window === 'undefined') {
    // If the response has set-cookie header, store it in data.__setCookie
    // so middleware.ts will pick it and set cookie for NextResponse.
    // Since the storefront and GQL server are running on the same domain,
    // the cookie is also set for requests running from client browser.
    const responseCookieLink = new ApolloLink((operation, forward) => {
      return forward(operation).pipe(
        map((response: any) => {
          const setCookie = operation
            .getContext()
            .response.headers.get('set-cookie');
          if (setCookie) {
            response.data = {
              ...(response.data || {}),
              __setCookie: setCookie,
            };
          }
          return response;
        })
      );
    });

    return [errorLink, responseCookieLink, stripCacheUrlLink, httpLink];
  } else {
    return [errorLink, stripCacheUrlLink, httpLink];
  }
}

export function createApolloClient(options?: { links?: ApolloLink[] }) {
  return new ApolloClient(createApolloClientOptions(options));
}

export function createApolloClientOptions(options?: { links?: ApolloLink[] }) {
  return {
    link: ApolloLink.from([...(options?.links ?? []), ...createIsomorphLink()]),
    cache: new InMemoryCache(CacheConfig),
    devtools: {
      enabled: process.env.NODE_ENV !== 'production',
    },
  };
}

const CacheConfig: InMemoryCacheConfig = {
  possibleTypes,
  fragments: createFragmentRegistry(
    NODE_ID,
    FIELD_VALUES_FRAGMENT,
    FIELD_METADATA_FRAGMENT,
    CATEGORY_SEARCH_RESULT_FRAGMENT,
    PAGE_SEARCH_RESULT_FRAGMENT,
    PRODUCT_SEARCH_RESULT_FRAGMENT,
    METADATA_FRAGMENT,
    IMAGE_FRAGMENT,
    ORDER_ADDRESS_FRAGMENT,
    CHECKOUT_FRAGMENT,
    CART_FRAGMENT,
    PRODUCT_FRAGMENT,
    PRODUCT_CARD_FRAGMENT,
    ALL_BLOCK_TYPES_FRAGMENT,
    BANNER_BLOCK_FRAGMENT,
    ORDER_FRAGMENT,
    ORDER_DETAIL_FRAGMENT
  ),
  typePolicies: {
    Query: {
      fields: {
        content: createContextualFieldPolicy('content'),
      },
    },
    CurrentUser: {
      keyFields: ['person', ['id']],
    },
    IFieldValueItem: {
      keyFields: false,
    },
  },
};
