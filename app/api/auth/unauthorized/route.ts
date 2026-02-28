import { NextRequest, NextResponse } from 'next/server';
import { getSafeRedirectUrl } from 'services/urlService';
import { get as getWebsite } from 'services/websiteService.server';
import { HeaderKeys } from 'utils/constants';
import { deleteCookie } from 'utils/cookies';
import { getHost } from 'utils/headers';

/**
 * Route Handler to handle unauthorized access.
 * Deletes the authentication cookie and redirects to login page.
 * This is used when authentication fails in Server Components.
 * In Next.js 16, cookies can only be modified in Server Actions or Route Handlers.
 */
export async function GET(request: NextRequest) {
  // Get redirect URL from query params or headers
  const redirectUrl = request.nextUrl.searchParams.get('redirectUrl');
  const originalUrl = request.headers.get(HeaderKeys.OriginalUrl);

  const baseUrl = await getHost();
  const safeRedirectUrl = getSafeRedirectUrl(redirectUrl, baseUrl);

  const { loginPageUrl, myPagesPageUrl } = await getWebsite();
  const finalRedirectUrl = safeRedirectUrl || originalUrl || myPagesPageUrl;

  // Construct absolute URL for login page
  // Use the request URL as base to ensure correct protocol and host
  const loginUrl = new URL(loginPageUrl, baseUrl);
  loginUrl.searchParams.set('redirectUrl', finalRedirectUrl);

  // Create redirect response and delete the authentication cookie
  // Also delete any cookie chunks that start with the token name
  deleteCookie();
  const response = NextResponse.redirect(loginUrl);

  return response;
}
