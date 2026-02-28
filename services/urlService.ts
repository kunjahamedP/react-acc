import { SearchParams } from 'models/searchParams';
import { ReadonlyURLSearchParams } from 'next/navigation';

/**
 * Builds a relative URL including searchParams.
 * @param path a pathname, usually returned by usePathname: https://nextjs.org/docs/app/api-reference/functions/use-pathname.
 * @param searchParams a search params, usually returned by useSearchParams: https://beta.nextjs.org/docs/api-reference/use-search-params.
 * @param filter a key-value filter object to toggle.
 * @param singleSelect flag to indicate if the filter is single or multiple select.
 * @returns a relative URL
 */
export function buildUrl(
  pathname: string,
  searchParams: ReadonlyURLSearchParams,
  filter: { [key: string]: any },
  singleSelect = false
): string {
  const searchParamsObj =
    SearchParams.fromReadonlyURLSearchParams(searchParams);
  searchParamsObj.toogle(filter, singleSelect);
  return `${pathname}${searchParamsObj.toString()}`;
}

/**
 * Builds an absolute URL to the Litium server, for a path where preconfigured host name process.env.RUNTIME_IMAGE_SERVER_URL or process.env.RUNTIME_LITIUM_SERVER_URL is used.
 * @remarks A relative Url might be returned if running on Litium Cloud, to reduce the roundtrip
 * @param pathname a pathname.
 * @param baseUrl in case of calling from Client Components, a base Url should be provided.
 * The value can be retreived from WebsiteContext.
 * The base Url can also be provided to explicitly define the base URL.
 * @returns an absolute URL to the Litium server
 */
export function buildServerUrl(pathname: string, baseUrl?: string): string {
  if (!baseUrl && process.env.RUNNING_IN_LITIUM_CLOUD === 'true') {
    // running in Litium Cloud
    return pathname;
  }
  let base = baseUrl || process.env.RUNTIME_LITIUM_SERVER_URL;
  if (!base) {
    return '';
  }
  return new URL(pathname, base).href;
}

/**
 * Returns a safe redirect URL (same-origin or relative path), or null if invalid.
 * Use before redirecting to prevent open redirect attacks.
 *
 * Accepted:
 * - Relative path starting with "/" (e.g. "/my-pages", "/page?tab=1").
 *   If the path contains a query param "redirectUrl", that value is validated
 *   recursively; if it points to another origin, the whole URL is rejected.
 * - Absolute URL with the same origin as baseOrigin.
 *
 * Rejected (returns null):
 * - Empty, null, or non-string input.
 * - Protocol-relative URL (e.g. "//evil.com").
 * - Absolute URL with a different origin (e.g. "https://evil.com").
 * - Relative path whose query has redirectUrl to an external URL.
 *
 * @param redirectUrl - URL from query/params (e.g. redirectUrl).
 * @param baseOrigin - Application origin (e.g. from getHost(): "https://localhost:3000").
 * @returns Safe URL string (path or same-origin full URL), or null if invalid.
 *
 * @example
 * getSafeRedirectUrl('/my-pages', 'https://localhost:3000') // => '/my-pages'
 * getSafeRedirectUrl('https://evil.com', 'https://localhost:3000') // => null
 * getSafeRedirectUrl('/page?redirectUrl=https://evil.com', 'https://localhost:3000') // => null (nested)
 */
export function getSafeRedirectUrl(
  redirectUrl: string | null | undefined,
  baseOrigin: string
): string | null {
  if (!redirectUrl || typeof redirectUrl !== 'string') {
    return null;
  }
  const trimmed = redirectUrl.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    try {
      const parsed = new URL(trimmed, baseOrigin);
      const nestedRedirect = parsed.searchParams.get('redirectUrl');
      if (nestedRedirect != null && nestedRedirect.trim() !== '') {
        const nestedSafe = getSafeRedirectUrl(
          nestedRedirect.trim(),
          baseOrigin
        );
        if (nestedSafe === null) return null;
      }
    } catch {
      return null;
    }
    return trimmed;
  }

  try {
    const base = new URL(baseOrigin);
    const parsed = new URL(trimmed, baseOrigin);
    if (parsed.origin === base.origin) {
      return parsed.href;
    }
  } catch {
    return null;
  }
  return null;
}
