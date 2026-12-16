import { z } from 'zod';
import { type AdminEnv, verifyAdminSession } from '../../_lib/admin-auth';

interface PaymentSettingsRow {
  require_payment_proof: number;
  nequi_enabled: number;
  nequi_number: string;
  nequi_holder: string;
  nequi_qr_data: string | null;
  daviplata_enabled: number;
  daviplata_number: string;
  daviplata_holder: string;
  daviplata_qr_data: string | null;
  instructions: string;
  updated_at: string;
}

const DEFAULT_INSTRUCTIONS =
  'Realiza la transferencia por el valor exacto de tus entradas y adjunta la captura o comprobante para confirmar tu cupo.';

const QR_DATA_URL_REGEX = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

const QrDataSchema = z
  .string()
  .trim()
  .max(650_000, 'La imagen QR supera el tamaño máximo permitido (650 KB).')
  .refine((val) => val === '' || QR_DATA_URL_REGEX.test(val), {
    message: 'El código QR debe ser una imagen válida en formato PNG, JPEG o WebP.',
  })
  .nullable()
  .optional()
  .transform((val) => (val && val.length > 0 ? val : null));

const PaymentSettingsUpdateSchema = z.object({
  requirePaymentProof: z.boolean(),
  nequiEnabled: z.boolean(),
  nequiNumber: z.string().trim().max(40, 'El número de Nequi no debe superar 40 caracteres.'),
  nequiHolder: z
    .string()
    .trim()
    .max(100, 'El titular de Nequi no debe superar 100 caracteres.')
    .default('Levensmark'),
  nequiQrData: QrDataSchema,
  daviplataEnabled: z.boolean(),
  daviplataNumber: z
    .string()
    .trim()
    .max(40, 'El número de DaviPlata no debe superar 40 caracteres.'),
  daviplataHolder: z
    .string()
    .trim()
    .max(100, 'El titular de DaviPlata no debe superar 100 caracteres.')
    .default('Levensmark'),
  daviplataQrData: QrDataSchema,
  instructions: z
    .string()
    .trim()
    .max(500, 'Las instrucciones no deben superar los 500 caracteres.')
    .default(DEFAULT_INSTRUCTIONS),
});

const jsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: jsonHeaders });
}

function mapRowToConfig(row: PaymentSettingsRow | null) {
  if (!row) {
    return {
      requirePaymentProof: true,
      nequiEnabled: true,
      nequiNumber: '',
      nequiHolder: 'Levensmark',
      nequiQrData: null as string | null,
      daviplataEnabled: true,
      daviplataNumber: '',
      daviplataHolder: 'Levensmark',
      daviplataQrData: null as string | null,
      instructions: DEFAULT_INSTRUCTIONS,
      updatedAt: null as string | null,
    };
  }

  return {
    requirePaymentProof: row.require_payment_proof === 1,
    nequiEnabled: row.nequi_enabled === 1,
    nequiNumber: row.nequi_number ?? '',
    nequiHolder: row.nequi_holder || 'Levensmark',
    nequiQrData: row.nequi_qr_data || null,
    daviplataEnabled: row.daviplata_enabled === 1,
    daviplataNumber: row.daviplata_number ?? '',
    daviplataHolder: row.daviplata_holder || 'Levensmark',
    daviplataQrData: row.daviplata_qr_data || null,
    instructions: row.instructions || DEFAULT_INSTRUCTIONS,
    updatedAt: row.updated_at ?? null,
  };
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
    const row = await db
      .prepare(
        `SELECT require_payment_proof, nequi_enabled, nequi_number, nequi_holder, nequi_qr_data,
                daviplata_enabled, daviplata_number, daviplata_holder, daviplata_qr_data,
                instructions, updated_at
         FROM payment_settings
         WHERE id = 1
         LIMIT 1`
      )
      .first<PaymentSettingsRow>();

    return jsonResponse({ ok: true, config: mapRowToConfig(row ?? null) });
  } catch (err) {
    console.error('Error en GET /api/admin/payment-settings:', err);
    return jsonResponse(
      { ok: false, message: 'Error al consultar la configuración de pagos.' },
      500
    );
  }
};

export const onRequestPut: PagesFunction<AdminEnv> = async (context) => {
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

  const parsed = PaymentSettingsUpdateSchema.safeParse(rawBody);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return jsonResponse(
      {
        ok: false,
        message: parsed.error.issues[0]?.message ?? 'Revisa los campos de configuración.',
        fieldErrors,
      },
      400
    );
  }

  const data = parsed.data;
  const nequiHolder = data.nequiHolder || 'Levensmark';
  const daviplataHolder = data.daviplataHolder || 'Levensmark';
  const instructions = data.instructions || DEFAULT_INSTRUCTIONS;

  try {
    await db
      .prepare(
        `INSERT INTO payment_settings (
          id, require_payment_proof,
          nequi_enabled, nequi_number, nequi_holder, nequi_qr_data,
          daviplata_enabled, daviplata_number, daviplata_holder, daviplata_qr_data,
          instructions, updated_at
        ) VALUES (
          1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
        )
        ON CONFLICT(id) DO UPDATE SET
          require_payment_proof = excluded.require_payment_proof,
          nequi_enabled = excluded.nequi_enabled,
          nequi_number = excluded.nequi_number,
          nequi_holder = excluded.nequi_holder,
          nequi_qr_data = excluded.nequi_qr_data,
          daviplata_enabled = excluded.daviplata_enabled,
          daviplata_number = excluded.daviplata_number,
          daviplata_holder = excluded.daviplata_holder,
          daviplata_qr_data = excluded.daviplata_qr_data,
          instructions = excluded.instructions,
          updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')`
      )
      .bind(
        data.requirePaymentProof ? 1 : 0,
        data.nequiEnabled ? 1 : 0,
        data.nequiNumber,
        nequiHolder,
        data.nequiQrData,
        data.daviplataEnabled ? 1 : 0,
        data.daviplataNumber,
        daviplataHolder,
        data.daviplataQrData,
        instructions
      )
      .run();

    const updatedRow = await db
      .prepare(
        `SELECT require_payment_proof, nequi_enabled, nequi_number, nequi_holder, nequi_qr_data,
                daviplata_enabled, daviplata_number, daviplata_holder, daviplata_qr_data,
                instructions, updated_at
         FROM payment_settings
         WHERE id = 1
         LIMIT 1`
      )
      .first<PaymentSettingsRow>();

    return jsonResponse({ ok: true, config: mapRowToConfig(updatedRow ?? null) });
  } catch (err) {
    console.error('Error en PUT /api/admin/payment-settings:', err);
    return jsonResponse(
      { ok: false, message: 'No fue posible guardar la configuración de pagos.' },
      500
    );
  }
};
