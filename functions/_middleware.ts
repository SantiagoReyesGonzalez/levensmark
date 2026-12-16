/**
 * Edge SEO, Canonical & Static Asset Integrity Middleware for Cloudflare Pages:
 * 1. Consolidates `www.levensmark.com` -> `https://levensmark.com` via permanent 301 redirect.
 * 2. Prevents HTML fallbacks or error responses on static asset paths (`/_astro/`, `/media/`, `/og/`)
 *    from ever being cached as immutable assets at the edge.
 * 3. Marks preview/staging `*.pages.dev` hostnames as `noindex, nofollow` to prevent duplicate indexing.
 */
const STATIC_ASSET_PREFIXES = ['/_astro/', '/media/', '/og/'];

const isStaticAssetPath = (pathname: string): boolean =>
  STATIC_ASSET_PREFIXES.some((prefix) => pathname.startsWith(prefix));

export const onRequest: PagesFunction = async (context) => {
  const url = new URL(context.request.url);

  if (url.hostname === 'www.levensmark.com') {
    const target = `https://levensmark.com${url.pathname}${url.search}`;
    return Response.redirect(target, 301);
  }

  const response = await context.next();

  if (isStaticAssetPath(url.pathname)) {
    const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
    if (contentType.startsWith('text/html') || response.status >= 400) {
      const headers = new Headers({
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'X-Content-Type-Options': 'nosniff',
      });
      if (url.hostname.endsWith('.pages.dev')) {
        headers.set('X-Robots-Tag', 'noindex, nofollow');
      }
      return new Response('Not Found', {
        status: 404,
        statusText: 'Not Found',
        headers,
      });
    }
  }

  if (url.hostname.endsWith('.pages.dev')) {
    const headers = new Headers(response.headers);
    headers.set('X-Robots-Tag', 'noindex, nofollow');
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  return response;
};
