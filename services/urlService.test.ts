import { ReadonlyURLSearchParams } from 'next/navigation';
import { buildUrl, getSafeRedirectUrl } from './urlService';

describe('buildUrl', () => {
  describe('with singleSelect is true', () => {
    test('should return correct url', () => {
      const url = buildUrl(
        '/foo',
        new ReadonlyURLSearchParams(new URLSearchParams('q=tops')),
        { q: 'bottoms' },
        true
      );
      expect(url).toBe('/foo?q=bottoms');
    });
  });
  describe('with singleSelect is false', () => {
    test('should return correct url', () => {
      const url = buildUrl(
        '/foo',
        new ReadonlyURLSearchParams(new URLSearchParams('q=tops')),
        { q: 'bottoms' }
      );
      expect(url).toBe('/foo?q=tops&q=bottoms');
    });
  });
});

describe('getSafeRedirectUrl', () => {
  const baseOrigin = 'https://localhost:3000';

  describe('invalid input', () => {
    test('returns null for null', () => {
      expect(getSafeRedirectUrl(null, baseOrigin)).toBe(null);
    });
    test('returns null for undefined', () => {
      expect(getSafeRedirectUrl(undefined, baseOrigin)).toBe(null);
    });
    test('returns null for empty string', () => {
      expect(getSafeRedirectUrl('', baseOrigin)).toBe(null);
    });
    test('returns null for whitespace-only string', () => {
      expect(getSafeRedirectUrl('   ', baseOrigin)).toBe(null);
    });
    test('returns null for non-string (number)', () => {
      expect(getSafeRedirectUrl(123 as any, baseOrigin)).toBe(null);
    });
  });

  describe('relative path (same-origin safe)', () => {
    test('returns path for simple relative path', () => {
      expect(getSafeRedirectUrl('/my-pages', baseOrigin)).toBe('/my-pages');
    });
    test('returns path with query string', () => {
      expect(getSafeRedirectUrl('/page?tab=1', baseOrigin)).toBe('/page?tab=1');
    });
    test('trims input and returns path', () => {
      expect(getSafeRedirectUrl('  /dashboard  ', baseOrigin)).toBe(
        '/dashboard'
      );
    });
    test('returns path when redirectUrl query is empty or safe relative', () => {
      expect(getSafeRedirectUrl('/page?redirectUrl=/other', baseOrigin)).toBe(
        '/page?redirectUrl=/other'
      );
    });
  });

  describe('relative path with nested redirectUrl (rejected)', () => {
    test('returns null when redirectUrl points to external origin', () => {
      expect(
        getSafeRedirectUrl('/page?redirectUrl=https://evil.com', baseOrigin)
      ).toBe(null);
    });
    test('returns null when redirectUrl is protocol-relative', () => {
      expect(
        getSafeRedirectUrl('/page?redirectUrl=//evil.com', baseOrigin)
      ).toBe(null);
    });
  });

  describe('protocol-relative URL', () => {
    test('returns null for //evil.com', () => {
      expect(getSafeRedirectUrl('//evil.com', baseOrigin)).toBe(null);
    });
  });

  describe('absolute URL', () => {
    test('returns href when same origin', () => {
      expect(
        getSafeRedirectUrl('https://localhost:3000/profile', baseOrigin)
      ).toBe('https://localhost:3000/profile');
    });
    test('returns null when different origin', () => {
      expect(getSafeRedirectUrl('https://evil.com/path', baseOrigin)).toBe(
        null
      );
    });
    test('returns null when different host same protocol', () => {
      expect(
        getSafeRedirectUrl('https://other.local:3000/path', baseOrigin)
      ).toBe(null);
    });
  });
});
