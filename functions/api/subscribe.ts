import { z } from 'zod';

interface Env {
  DB?: D1Database;
}

const SubscribeSchema = z.object({
  email: z.string().trim().toLowerCase().email('Ingresa un correo electrónico válido.').max(160),
  full_name: z.string().trim().max(120).optional().default(''),
  source: z.string().trim().max(60).optional().default('home-cta'),
  website: z.string().optional().default(''),
});

const jsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: jsonHeaders });
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  try {
    if (!context.env.DB) {
      return jsonResponse(
        { ok: false, message: 'La base de datos no está configurada en este entorno.' },
        503
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await context.request.json();
    } catch {
      return jsonResponse({ ok: false, message: 'Solicitud inválida.' }, 400);
    }

    if (
      rawBody &&
      typeof rawBody === 'object' &&
      'website' in rawBody &&
      typeof (rawBody as { website?: unknown }).website === 'string' &&
      (rawBody as { website: string }).website.trim().length > 0
    ) {
      return jsonResponse({ ok: true, message: '¡Bienvenido a la comunidad Levensmark!' }, 200);
    }

    const parsed = SubscribeSchema.safeParse(rawBody);
    if (!parsed.success) {
      return jsonResponse(
        { ok: false, message: parsed.error.issues[0]?.message ?? 'Correo inválido.' },
        400
      );
    }

    const data = parsed.data;
    await context.env.DB.prepare(
      `INSERT INTO community_subscribers (email, full_name, source)
       VALUES (?, ?, ?)
       ON CONFLICT(email) DO NOTHING`
    )
      .bind(data.email, data.full_name || null, data.source || 'home-cta')
      .run();

    return jsonResponse(
      {
        ok: true,
        message: '¡Gracias por sumarte! Recibirás novedades del libro y próximos lanzamientos.',
      },
      201
    );
  } catch (err) {
    console.error('Error en /api/subscribe:', err);
    return jsonResponse(
      { ok: false, message: 'No pudimos registrar tu correo en este momento.' },
      500
    );
  }
};
