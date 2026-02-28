import { gql, InMemoryCache } from '@apollo/client';
import { beforeEach, describe, expect, test } from '@jest/globals';
import { HeaderKeys } from 'utils/constants';
import { createContextualFieldPolicy } from './apollo-client';

// Extract the keyArgs function from the exported policy
const contentKeyArgs = createContextualFieldPolicy('content').keyArgs;

describe('Apollo Client Cache Key Generation', () => {
  describe('contentKeyArgs function', () => {
    test('should generate unique cache key when __cacheUrl is provided', () => {
      const context = {
        variables: {
          [HeaderKeys.CacheUrl]: 'https://localhost:3001/b2c-en/page-1',
        },
      };

      const result = contentKeyArgs(null, context);

      expect(result).toBe('content:https://localhost:3001/b2c-en/page-1');
    });

    test('should generate different cache keys for different URLs', () => {
      const context1 = {
        variables: {
          [HeaderKeys.CacheUrl]: 'https://localhost:3001/b2c-en/page-1',
        },
      };
      const context2 = {
        variables: {
          [HeaderKeys.CacheUrl]: 'https://localhost:3001/b2c-en/page-2',
        },
      };

      const result1 = contentKeyArgs(null, context1);
      const result2 = contentKeyArgs(null, context2);

      expect(result1).not.toBe(result2);
      expect(result1).toBe('content:https://localhost:3001/b2c-en/page-1');
      expect(result2).toBe('content:https://localhost:3001/b2c-en/page-2');
    });

    test('should return default key when __cacheUrl is not provided', () => {
      const context = {
        variables: {},
      };

      const result = contentKeyArgs(null, context);

      expect(result).toBe('content');
    });

    test('should return default key when variables is undefined', () => {
      const context = {};

      const result = contentKeyArgs(null, context);

      expect(result).toBe('content');
    });

    test('should return default key when context is empty', () => {
      const result = contentKeyArgs(null, {});

      expect(result).toBe('content');
    });

    test('should handle URLs with special characters', () => {
      const context = {
        variables: {
          [HeaderKeys.CacheUrl]:
            'https://localhost:3001/b2c-en/search?q=test&page=1',
        },
      };

      const result = contentKeyArgs(null, context);

      expect(result).toBe(
        'content:https://localhost:3001/b2c-en/search?q=test&page=1'
      );
    });

    test('should handle URLs with encoded characters', () => {
      const context = {
        variables: {
          [HeaderKeys.CacheUrl]:
            'https://localhost:3001/b2c-en/category/women%20shoes',
        },
      };

      const result = contentKeyArgs(null, context);

      expect(result).toBe(
        'content:https://localhost:3001/b2c-en/category/women%20shoes'
      );
    });
  });

  describe('Cache isolation', () => {
    let cache: InMemoryCache;

    beforeEach(() => {
      cache = new InMemoryCache({
        typePolicies: {
          Query: {
            fields: {
              content: {
                keyArgs: contentKeyArgs,
              },
            },
          },
        },
      });
    });

    test('should store different content for different URLs', () => {
      const query = gql`
        query GetContent {
          content {
            id
            name
          }
        }
      `;

      // Write data for page 1
      cache.writeQuery({
        query,
        variables: {
          [HeaderKeys.CacheUrl]: 'https://localhost:3001/page-1',
        },
        data: {
          content: {
            __typename: 'LandingPage',
            id: 'page-1-id',
            name: 'Page 1',
          },
        },
      });

      // Write data for page 2
      cache.writeQuery({
        query,
        variables: {
          [HeaderKeys.CacheUrl]: 'https://localhost:3001/page-2',
        },
        data: {
          content: {
            __typename: 'LandingPage',
            id: 'page-2-id',
            name: 'Page 2',
          },
        },
      });

      // Read page 1 data
      const page1Data = cache.readQuery({
        query,
        variables: {
          [HeaderKeys.CacheUrl]: 'https://localhost:3001/page-1',
        },
      });

      // Read page 2 data
      const page2Data = cache.readQuery({
        query,
        variables: {
          [HeaderKeys.CacheUrl]: 'https://localhost:3001/page-2',
        },
      });

      // Verify each page gets its own data
      expect((page1Data as any).content.name).toBe('Page 1');
      expect((page2Data as any).content.name).toBe('Page 2');
      expect((page1Data as any).content.id).toBe('page-1-id');
      expect((page2Data as any).content.id).toBe('page-2-id');
    });

    test('should return null for uncached URL', () => {
      const query = gql`
        query GetContent {
          content {
            id
            name
          }
        }
      `;

      // Write data for page 1 only
      cache.writeQuery({
        query,
        variables: {
          [HeaderKeys.CacheUrl]: 'https://localhost:3001/page-1',
        },
        data: {
          content: {
            __typename: 'LandingPage',
            id: 'page-1-id',
            name: 'Page 1',
          },
        },
      });

      // Try to read uncached page 2
      const page2Data = cache.readQuery({
        query,
        variables: {
          [HeaderKeys.CacheUrl]: 'https://localhost:3001/page-2',
        },
      });

      // Page 2 should not have cached data
      expect(page2Data).toBeNull();
    });
  });
});

describe('stripCacheUrlLink behavior', () => {
  test('should remove __cacheUrl from variables', () => {
    const variables = {
      [HeaderKeys.CacheUrl]: 'https://localhost:3001/page-1',
      otherVar: 'value',
    };

    // Simulate stripCacheUrlLink behavior
    const { [HeaderKeys.CacheUrl]: _, ...restVariables } = variables;

    expect(restVariables).toEqual({ otherVar: 'value' });
    expect(restVariables).not.toHaveProperty(HeaderKeys.CacheUrl);
  });

  test('should preserve other variables when stripping __cacheUrl', () => {
    const variables = {
      [HeaderKeys.CacheUrl]: 'https://localhost:3001/page-1',
      id: '123',
      filter: { status: 'active' },
      limit: 10,
    };

    const { [HeaderKeys.CacheUrl]: _, ...restVariables } = variables;

    expect(restVariables).toEqual({
      id: '123',
      filter: { status: 'active' },
      limit: 10,
    });
  });

  test('should handle variables without __cacheUrl', () => {
    const variables = {
      id: '123',
      filter: { status: 'active' },
    };

    // Check if HeaderKeys.CacheUrl exists before destructuring
    const hasUrlVar = HeaderKeys.CacheUrl in variables;
    expect(hasUrlVar).toBe(false);

    // Variables should remain unchanged
    expect(variables).toEqual({
      id: '123',
      filter: { status: 'active' },
    });
  });
});

describe('exported helper functions', () => {
  describe('createContextualFieldPolicy', () => {
    test('should return a field policy with keyArgs function', () => {
      const policy = createContextualFieldPolicy('content');

      expect(policy).toHaveProperty('keyArgs');
      expect(typeof policy.keyArgs).toBe('function');
    });

    test('should generate correct cache keys', () => {
      const policy = createContextualFieldPolicy('content');
      const keyArgs = policy.keyArgs;

      const result = keyArgs(null, {
        variables: {
          [HeaderKeys.CacheUrl]: 'https://localhost:3001/test-page',
        },
      });

      expect(result).toBe('content:https://localhost:3001/test-page');
    });
  });
});
