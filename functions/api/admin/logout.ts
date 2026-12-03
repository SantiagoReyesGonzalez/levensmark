import { type AdminEnv, clearSessionCookie } from '../../_lib/admin-auth';

export const onRequestPost: PagesFunction<AdminEnv> = async (context) => {
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'Set-Cookie': clearSessionCookie(context.request),
    },
  });
};
