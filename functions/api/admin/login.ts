import {
  type AdminEnv,
  createSessionCookie,
  isAdminConfigured,
  verifyAdminSession,
  verifyPassword,
} from '../../_lib/admin-auth';

const jsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

export const onRequestGet: PagesFunction<AdminEnv> = async (context) => {
  const configured = isAdminConfigured(context.env);
  const authenticated = configured ? await verifyAdminSession(context.request, context.env) : false;

  return new Response(JSON.stringify({ ok: true, configured, authenticated }), {
    status: 200,
    headers: jsonHeaders,
  });
};

export const onRequestPost: PagesFunction<AdminEnv> = async (context) => {
  if (!isAdminConfigured(context.env)) {
    return new Response(
      JSON.stringify({
        ok: false,
        message: 'La contraseña de administración (ADMIN_PASSWORD) no está configurada en el entorno.',
      }),
      { status: 503, headers: jsonHeaders }
    );
  }

  let body: { password?: unknown };
  try {
    body = (await context.request.json()) as { password?: unknown };
  } catch {
    return new Response(JSON.stringify({ ok: false, message: 'Solicitud inválida.' }), {
      status: 400,
      headers: jsonHeaders,
    });
  }

  const password = typeof body.password === 'string' ? body.password : '';
  if (!password || !verifyPassword(password, context.env)) {
    return new Response(JSON.stringify({ ok: false, message: 'Contraseña incorrecta.' }), {
      status: 401,
      headers: jsonHeaders,
    });
  }

  const cookie = await createSessionCookie(context.request, context.env);
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      ...jsonHeaders,
      'Set-Cookie': cookie,
    },
  });
};
