/**
 * Edge SEO & Canonical Middleware for Cloudflare Pages:
 * 1. Consolidates `www.levensmark.com` -> `https://levensmark.com` via permanent 301 redirect.
 * 2. Marks preview/staging `*.pages.dev` hostnames as `noindex, nofollow` to prevent duplicate indexing.
 */
export const onRequest: PagesFunction = async (context) => {
  const url = new URL(context.request.url);

  if (url.hostname === 'www.levensmark.com') {
    const target = `https://levensmark.com${url.pathname}${url.search}`;
    return Response.redirect(target, 301);
  }

  const response = await context.next();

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
