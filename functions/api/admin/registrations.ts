import { type AdminEnv, verifyAdminSession } from '../../_lib/admin-auth';

const jsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: jsonHeaders });
}

interface RegistrationStatsRow {
  adults_count?: number;
  children_count?: number;
  estimated_total_cop?: number;
  created_at?: string;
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
    let activeEvent = await db
      .prepare(
        `SELECT id, slug, title, event_date, event_time, location, modality, status
         FROM events
         WHERE slug = 'levensmark-experience-2026'
         LIMIT 1`
      )
      .first();

    if (!activeEvent) {
      activeEvent = await db
        .prepare(
          `SELECT id, slug, title, event_date, event_time, location, modality, status
           FROM events
           ORDER BY id DESC
           LIMIT 1`
        )
        .first();
    }

    const registrationsResult = await db
      .prepare(
        `SELECT r.id, r.full_name, r.email, r.phone, r.city, r.age,
                COALESCE(r.adults_count, 1) AS adults_count,
                COALESCE(r.children_count, 0) AS children_count,
                COALESCE(r.estimated_total_cop, 70000) AS estimated_total_cop,
                r.referral_source, r.interest, r.created_at,
                e.title AS event_title, e.slug AS event_slug
         FROM registrations r
         LEFT JOIN events e ON e.id = r.event_id
         ORDER BY r.created_at DESC`
      )
      .all<RegistrationStatsRow>();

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
    let last7DaysRegistrations = 0;
    let totalAttendees = 0;
    let totalEstimatedCop = 0;

    for (const row of registrations) {
      const adults = Number(row.adults_count ?? 1);
      const children = Number(row.children_count ?? 0);
      const estimated = Number(row.estimated_total_cop ?? adults * 70000 + children * 50000);
      totalAttendees += adults + children;
      totalEstimatedCop += estimated;

      const created = Date.parse(String(row.created_at ?? ''));
      if (Number.isFinite(created) && created >= sevenDaysAgo) {
        last7DaysRegistrations += 1;
      }
    }

    return jsonResponse({
      ok: true,
      activeEvent: activeEvent ?? null,
      stats: {
        totalRegistrations: registrations.length,
        totalAttendees,
        totalEstimatedCop,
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
