import { z } from 'zod';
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
  payment_method?: string;
  payment_status?: string;
  payment_reference?: string | null;
  receipt_filename?: string | null;
  receipt_mime?: string | null;
  receipt_size?: number | null;
  payment_reviewed_at?: string | null;
  has_receipt?: number;
  created_at?: string;
}

const PatchPaymentStatusSchema = z.object({
  id: z.coerce.number().int().positive('ID de inscripción inválido.'),
  paymentStatus: z.enum(['verified', 'rejected', 'pending_review', 'unpaid'], {
    error: 'Estado de pago inválido.',
  }),
});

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
                COALESCE(r.payment_method, 'pendiente') AS payment_method,
                COALESCE(r.payment_status, 'unpaid') AS payment_status,
                r.payment_reference,
                r.receipt_filename,
                r.receipt_mime,
                r.receipt_size,
                r.payment_reviewed_at,
                CASE WHEN r.receipt_filename IS NOT NULL AND r.receipt_filename != '' THEN 1 ELSE 0 END AS has_receipt,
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
    let verifiedCop = 0;
    let pendingReviewCount = 0;
    let verifiedCount = 0;
    let unpaidCount = 0;
    let rejectedCount = 0;

    for (const row of registrations) {
      const adults = Number(row.adults_count ?? 1);
      const children = Number(row.children_count ?? 0);
      const estimated = Number(row.estimated_total_cop ?? adults * 70000 + children * 50000);
      totalAttendees += adults + children;
      totalEstimatedCop += estimated;

      const status = String(row.payment_status ?? 'unpaid');
      if (status === 'verified') {
        verifiedCount += 1;
        verifiedCop += estimated;
      } else if (status === 'pending_review') {
        pendingReviewCount += 1;
      } else if (status === 'rejected') {
        rejectedCount += 1;
      } else {
        unpaidCount += 1;
      }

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
        verifiedCop,
        pendingReviewCount,
        verifiedCount,
        unpaidCount,
        rejectedCount,
      },
      registrations,
      subscribers,
    });
  } catch (err) {
    console.error('Error en GET /api/admin/registrations:', err);
    return jsonResponse({ ok: false, message: 'Error al consultar los registros.' }, 500);
  }
};

export const onRequestPatch: PagesFunction<AdminEnv> = async (context) => {
  if (!(await verifyAdminSession(context.request, context.env))) {
    return jsonResponse({ ok: false, message: 'No autorizado.' }, 401);
  }

  const db = context.env.DB;
  if (!db) {
    return jsonResponse({ ok: false, message: 'Base de datos D1 no disponible.' }, 503);
  }

  let rawBody: unknown;
  try {
    rawBody = await context.request.json();
  } catch {
    return jsonResponse({ ok: false, message: 'Solicitud inválida (JSON mal formado).' }, 400);
  }

  const parsed = PatchPaymentStatusSchema.safeParse(rawBody);
  if (!parsed.success) {
    return jsonResponse(
      { ok: false, message: parsed.error.issues[0]?.message ?? 'Datos inválidos.' },
      400
    );
  }

  const { id, paymentStatus } = parsed.data;

  try {
    const result = await db
      .prepare(
        `UPDATE registrations
         SET payment_status = ?,
             payment_reviewed_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
         WHERE id = ?`
      )
      .bind(paymentStatus, id)
      .run();

    if ((result.meta?.changes ?? 0) === 0) {
      return jsonResponse({ ok: false, message: 'Inscripción no encontrada.' }, 404);
    }

    return jsonResponse({ ok: true, id, paymentStatus });
  } catch (err) {
    console.error('Error en PATCH /api/admin/registrations:', err);
    return jsonResponse(
      { ok: false, message: 'No fue posible actualizar el estado de pago.' },
      500
    );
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
    if (type === 'registration') {
      await db.prepare('DELETE FROM payment_receipts WHERE registration_id = ?').bind(id).run();
    }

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
