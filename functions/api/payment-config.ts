interface Env {
  DB?: D1Database;
}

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

const jsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

function buildDefaultConfig() {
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

function mapRowToConfig(row: PaymentSettingsRow | null) {
  if (!row) {
    return buildDefaultConfig();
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

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const db = context.env.DB;
  if (!db) {
    return new Response(
      JSON.stringify({ ok: true, config: buildDefaultConfig() }),
      { status: 200, headers: jsonHeaders }
    );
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

    return new Response(
      JSON.stringify({ ok: true, config: mapRowToConfig(row ?? null) }),
      { status: 200, headers: jsonHeaders }
    );
  } catch (err) {
    console.error('Error en GET /api/payment-config:', err);
    return new Response(
      JSON.stringify({ ok: true, config: buildDefaultConfig() }),
      { status: 200, headers: jsonHeaders }
    );
  }
};
