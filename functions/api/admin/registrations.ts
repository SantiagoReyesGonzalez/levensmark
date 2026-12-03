import { type AdminEnv, verifyAdminSession } from '../../_lib/admin-auth';

const jsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: jsonHeaders });
}

export const onRequestGet: PagesFunction<AdminEnv> = async (context) => {
  if (!(await verifyAdminSession(context.request, context.env))) {
    return jsonResponse({ ok: false, message: 'No autorizado.' }, 401);
  }

  const db = context.env.DB;
  if (!db) {
    return jsonResponse({ ok: false, message: 'Base de datos D1 no disponible.' }, 503);
  }

  try {
    const activeEvent = await db
      .prepare(
        `SELECT id, slug, title, event_date, location, modality, status
         FROM events
         WHERE slug = 'experiencia-sin-limites-2027'
         LIMIT 1`
      )
      .first();

    const registrationsResult = await db
      .prepare(
        `SELECT r.id, r.full_name, r.email, r.phone, r.city, r.age,
                r.referral_source, r.interest, r.created_at,
                e.title AS event_title, e.slug AS event_slug
         FROM registrations r
         LEFT JOIN events e ON e.id = r.event_id
         ORDER BY r.created_at DESC`
      )
      .all();

    const subscribersResult = await db
      .prepare(
        `SELECT id, email, full_name, source, created_at
         FROM community_subscribers
         ORDER BY created_at DESC`
      )
      .all();

    const registrations = registrationsResult.results ?? [];
    const subscribers = subscribersResult.results ?? [];

    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const last7DaysRegistrations = registrations.filter((row) => {
      const created = Date.parse(String((row as { created_at?: string }).created_at ?? ''));
      return Number.isFinite(created) && created >= sevenDaysAgo;
    }).length;

    return jsonResponse({
      ok: true,
      activeEvent: activeEvent ?? null,
      stats: {
        totalRegistrations: registrations.length,
        last7DaysRegistrations,
        totalSubscribers: subscribers.length,
      },
      registrations,
      subscribers,
    });
  } catch (err) {
    console.error('Error en GET /api/admin/registrations:', err);
    return jsonResponse({ ok: false, message: 'Error al consultar los registros.' }, 500);
  }
};

export const onRequestDelete: PagesFunction<AdminEnv> = async (context) => {
  if (!(await verifyAdminSession(context.request, context.env))) {
    return jsonResponse({ ok: false, message: 'No autorizado.' }, 401);
  }

  const db = context.env.DB;
  if (!db) {
    return jsonResponse({ ok: false, message: 'Base de datos D1 no disponible.' }, 503);
  }

  const url = new URL(context.request.url);
  const type = url.searchParams.get('type') ?? 'registration';
  const idRaw = url.searchParams.get('id') ?? '';
  const id = Number.parseInt(idRaw, 10);

  if (!Number.isInteger(id) || id <= 0) {
    return jsonResponse({ ok: false, message: 'ID inválido.' }, 400);
  }

  if (type !== 'registration' && type !== 'subscriber') {
    return jsonResponse({ ok: false, message: 'Tipo de registro inválido.' }, 400);
  }

  try {
    const table = type === 'subscriber' ? 'community_subscribers' : 'registrations';
    const result = await db.prepare(`DELETE FROM ${table} WHERE id = ?`).bind(id).run();

    if ((result.meta?.changes ?? 0) === 0) {
      return jsonResponse({ ok: false, message: 'Registro no encontrado.' }, 404);
    }

    return jsonResponse({ ok: true, deletedId: id, type });
  } catch (err) {
    console.error('Error en DELETE /api/admin/registrations:', err);
    return jsonResponse({ ok: false, message: 'No fue posible eliminar el registro.' }, 500);
  }
};
