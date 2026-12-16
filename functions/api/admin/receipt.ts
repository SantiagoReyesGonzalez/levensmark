import { type AdminEnv, verifyAdminSession } from '../../_lib/admin-auth';

interface ReceiptRow {
  mime_type: string;
  filename: string;
  data_base64: string;
  size_bytes: number;
}

const jsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: jsonHeaders });
}

function sanitizeHeaderFilename(raw: string, fallback: string): string {
  const cleaned = raw
    .replace(/[\r\n"\\/]/g, '_')
    .replace(/[^\x20-\x7E]/g, '_')
    .trim()
    .slice(0, 120);
  return cleaned || fallback;
}

export const onRequestGet: PagesFunction<AdminEnv> = async (context) => {
  if (!(await verifyAdminSession(context.request, context.env))) {
    return jsonResponse({ ok: false, message: 'No autorizado.' }, 401);
  }

  const db = context.env.DB;
  if (!db) {
    return jsonResponse({ ok: false, message: 'Base de datos D1 no disponible.' }, 503);
  }

  const url = new URL(context.request.url);
  const idRaw = url.searchParams.get('id') ?? '';
  const id = Number.parseInt(idRaw, 10);

  if (!Number.isInteger(id) || id <= 0) {
    return jsonResponse({ ok: false, message: 'ID de inscripción inválido.' }, 400);
  }

  try {
    const row = await db
      .prepare(
        `SELECT mime_type, filename, data_base64, size_bytes
         FROM payment_receipts
         WHERE registration_id = ?
         LIMIT 1`
      )
      .bind(id)
      .first<ReceiptRow>();

    if (!row || !row.data_base64) {
      return jsonResponse({ ok: false, message: 'Comprobante no encontrado.' }, 404);
    }

    const binaryString = atob(row.data_base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i += 1) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    const safeFilename = sanitizeHeaderFilename(row.filename, `comprobante-${id}`);

    return new Response(bytes, {
      status: 200,
      headers: {
        'Content-Type': row.mime_type || 'application/octet-stream',
        'Content-Disposition': `inline; filename="${safeFilename}"`,
        'Content-Length': String(bytes.byteLength),
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err) {
    console.error('Error en GET /api/admin/receipt:', err);
    return jsonResponse({ ok: false, message: 'Error al recuperar el comprobante.' }, 500);
  }
};
