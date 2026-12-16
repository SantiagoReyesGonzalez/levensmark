import { z } from 'zod';

interface Env {
  DB?: D1Database;
}

const ADULT_PRICE_COP = 70000;
const CHILD_PRICE_COP = 50000;
const MAX_RECEIPT_BYTES = 1_250_000;
const BASE64_REGEX = /^[A-Za-z0-9+/]+={0,2}$/;

const ReceiptSchema = z.object({
  filename: z.string().trim().min(1, 'El archivo debe tener nombre.').max(180),
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp', 'application/pdf'], {
    error: 'Formato no permitido. Adjunta una imagen JPG, PNG, WebP o un PDF.',
  }),
  dataBase64: z
    .string()
    .min(20, 'El comprobante está vacío o incompleto.')
    .max(1_750_000, 'El comprobante supera el tamaño máximo permitido (1.25 MB).'),
});

const RegistrationSchema = z.object({
  event_slug: z.string().trim().min(1).max(100).default('levensmark-experience-2026'),
  nombre: z
    .string()
    .trim()
    .min(2, 'Ingresa tu nombre completo.')
    .max(120, 'El nombre es demasiado largo.')
    .regex(/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s.'-]+$/, 'Usa solo letras y espacios en tu nombre.'),
  correo: z.string().trim().toLowerCase().email('Ingresa un correo electrónico válido.').max(160),
  telefono: z
    .string()
    .trim()
    .regex(/^[0-9]{10}$/, 'Ingresa un número celular válido de 10 dígitos (ej: 3105551234).'),
  ciudad: z.string().trim().min(2, 'Ingresa tu ciudad de residencia.').max(100),
  edad: z.coerce
    .number({ error: 'Ingresa una edad válida.' })
    .int('La edad debe ser un número entero.')
    .min(14, 'El titular de la reserva debe tener al menos 14 años.')
    .max(120, 'Ingresa una edad válida.'),
  adultos: z.coerce
    .number({ error: 'Indica la cantidad de entradas para adultos.' })
    .int('La cantidad de adultos debe ser un número entero.')
    .min(1, 'Debes seleccionar al menos 1 entrada de adulto.')
    .max(20, 'Para grupos mayores a 20 personas contáctanos directamente.')
    .default(1),
  ninos: z.coerce
    .number({ error: 'Indica la cantidad de entradas para niños.' })
    .int('La cantidad de niños debe ser un número entero.')
    .min(0, 'La cantidad de niños no puede ser negativa.')
    .max(20, 'Para grupos mayores a 20 niños contáctanos directamente.')
    .default(0),
  comoSeEntero: z
    .enum(['comunidad', 'amigo', 'redes', 'organizadores', 'otro', ''], {
      error: 'Selecciona cómo te enteraste del evento.',
    })
    .optional()
    .default(''),
  interes: z
    .string()
    .trim()
    .max(400, 'El mensaje no debe superar los 400 caracteres.')
    .optional()
    .default(''),
  metodoPago: z
    .enum(['nequi', 'daviplata', 'pendiente'], {
      error: 'Selecciona el medio con el que realizaste el pago.',
    })
    .optional()
    .default('pendiente'),
  referenciaPago: z
    .string()
    .trim()
    .max(80, 'La referencia de pago no debe superar los 80 caracteres.')
    .optional()
    .default(''),
  comprobante: ReceiptSchema.nullable().optional(),
  aceptaPolitica: z.literal(true, {
    error: 'Debes aceptar la política de privacidad para continuar.',
  }),
  website: z.string().optional().default(''),
});

const jsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: jsonHeaders });
}

interface ValidatedReceipt {
  filename: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf';
  dataBase64: string;
  sizeBytes: number;
}

function validateReceiptPayload(
  receipt: z.infer<typeof ReceiptSchema>
): { ok: true; value: ValidatedReceipt } | { ok: false; error: string } {
  const stripped = receipt.dataBase64
    .replace(/^data:[^;]+;base64,/i, '')
    .replace(/\s+/g, '');

  if (stripped.length < 20 || stripped.length % 4 !== 0 || !BASE64_REGEX.test(stripped)) {
    return {
      ok: false,
      error: 'El archivo del comprobante no es válido. Intenta adjuntarlo nuevamente.',
    };
  }

  const padding = stripped.endsWith('==') ? 2 : stripped.endsWith('=') ? 1 : 0;
  const sizeBytes = Math.floor((stripped.length * 3) / 4) - padding;

  if (sizeBytes < 16) {
    return { ok: false, error: 'El archivo del comprobante está vacío o dañado.' };
  }

  if (sizeBytes > MAX_RECEIPT_BYTES) {
    return {
      ok: false,
      error: 'El comprobante supera el tamaño máximo permitido (1.25 MB).',
    };
  }

  const safeFilename =
    receipt.filename
      .replace(/[\r\n\t\0]/g, ' ')
      .trim()
      .slice(0, 180) || 'comprobante';

  return {
    ok: true,
    value: {
      filename: safeFilename,
      mimeType: receipt.mimeType,
      dataBase64: stripped,
      sizeBytes,
    },
  };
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
      return jsonResponse({ ok: false, message: 'Solicitud inválida (JSON mal formado).' }, 400);
    }

    // Honeypot anti-bots
    if (
      rawBody &&
      typeof rawBody === 'object' &&
      'website' in rawBody &&
      typeof (rawBody as { website?: unknown }).website === 'string' &&
      (rawBody as { website: string }).website.trim().length > 0
    ) {
      return jsonResponse({ ok: true, message: '¡Tu reserva quedó confirmada!' }, 200);
    }

    const parsed = RegistrationSchema.safeParse(rawBody);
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
          message: parsed.error.issues[0]?.message ?? 'Revisa los campos marcados en el formulario.',
          fieldErrors,
        },
        400
      );
    }

    const data = parsed.data;
    const db = context.env.DB;

    // Read live payment requirement setting (defaults to required = true)
    let requirePaymentProof = true;
    try {
      const settingsRow = await db
        .prepare('SELECT require_payment_proof FROM payment_settings WHERE id = 1 LIMIT 1')
        .first<{ require_payment_proof: number }>();
      if (settingsRow && typeof settingsRow.require_payment_proof === 'number') {
        requirePaymentProof = settingsRow.require_payment_proof === 1;
      }
    } catch {
      requirePaymentProof = true;
    }

    const hasReceiptInput = Boolean(data.comprobante);
    const businessErrors: Record<string, string> = {};

    if (requirePaymentProof) {
      if (!hasReceiptInput) {
        businessErrors.comprobante =
          'Debes adjuntar el soporte de pago para completar tu inscripción.';
      }
      if (data.metodoPago !== 'nequi' && data.metodoPago !== 'daviplata') {
        businessErrors.metodoPago = 'Selecciona el medio con el que realizaste el pago.';
      }
    } else if (hasReceiptInput && data.metodoPago !== 'nequi' && data.metodoPago !== 'daviplata') {
      businessErrors.metodoPago = 'Selecciona el medio con el que realizaste el pago.';
    }

    let validatedReceipt: ValidatedReceipt | null = null;
    if (data.comprobante) {
      const receiptCheck = validateReceiptPayload(data.comprobante);
      if (!receiptCheck.ok) {
        businessErrors.comprobante = receiptCheck.error;
      } else {
        validatedReceipt = receiptCheck.value;
      }
    }

    if (Object.keys(businessErrors).length > 0) {
      const firstMessage =
        businessErrors.metodoPago ??
        businessErrors.comprobante ??
        'Revisa los datos de pago en el formulario.';
      return jsonResponse(
        {
          ok: false,
          message: firstMessage,
          fieldErrors: businessErrors,
        },
        400
      );
    }

    const eventRow = await db
      .prepare('SELECT id, status FROM events WHERE slug = ? LIMIT 1')
      .bind(data.event_slug)
      .first<{ id: number; status: string }>();

    if (!eventRow) {
      return jsonResponse(
        { ok: false, message: 'El evento seleccionado no se encuentra disponible.' },
        404
      );
    }

    if (eventRow.status !== 'open') {
      return jsonResponse(
        { ok: false, message: 'Las inscripciones para este evento se encuentran cerradas.' },
        409
      );
    }

    const referral = data.comoSeEntero || 'no_especificado';
    const estimatedTotalCop = data.adultos * ADULT_PRICE_COP + data.ninos * CHILD_PRICE_COP;

    const paymentMethod = validatedReceipt ? data.metodoPago : 'pendiente';
    const paymentStatus = validatedReceipt ? 'pending_review' : 'unpaid';
    const paymentReference = data.referenciaPago ? data.referenciaPago : null;

    try {
      const result = await db
        .prepare(
          `INSERT INTO registrations (
            event_id, full_name, email, city, age, phone,
            adults_count, children_count, estimated_total_cop,
            referral_source, interest, knows_levensmark,
            wants_book_preview, accepts_updates, accepts_image, accepts_privacy,
            payment_method, payment_status, payment_reference,
            receipt_filename, receipt_mime, receipt_size
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'no_especificado', 0, 1, 0, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          eventRow.id,
          data.nombre,
          data.correo,
          data.ciudad,
          data.edad,
          data.telefono,
          data.adultos,
          data.ninos,
          estimatedTotalCop,
          referral,
          data.interes,
          data.aceptaPolitica ? 1 : 0,
          paymentMethod,
          paymentStatus,
          paymentReference,
          validatedReceipt?.filename ?? null,
          validatedReceipt?.mimeType ?? null,
          validatedReceipt?.sizeBytes ?? null
        )
        .run();

      const registrationId = result.meta?.last_row_id ?? null;

      if (validatedReceipt) {
        if (!registrationId) {
          throw new Error('No se obtuvo el ID de inscripción para guardar el comprobante.');
        }
        try {
          await db
            .prepare(
              `INSERT INTO payment_receipts (
                registration_id, mime_type, filename, data_base64, size_bytes
              ) VALUES (?, ?, ?, ?, ?)`
            )
            .bind(
              registrationId,
              validatedReceipt.mimeType,
              validatedReceipt.filename,
              validatedReceipt.dataBase64,
              validatedReceipt.sizeBytes
            )
            .run();
        } catch (receiptErr) {
          try {
            await db.prepare('DELETE FROM registrations WHERE id = ?').bind(registrationId).run();
          } catch (rollbackErr) {
            console.error('Error revirtiendo inscripción huérfana:', rollbackErr);
          }
          throw receiptErr;
        }
      }

      return jsonResponse(
        {
          ok: true,
          message: validatedReceipt
            ? '¡Recibimos tu inscripción y tu soporte de pago! Nuestro equipo lo verificará muy pronto.'
            : '¡Tu lugar en LEVENSMARK EXPERIENCE 2026 quedó reservado!',
          registrationId,
          adultsCount: data.adultos,
          childrenCount: data.ninos,
          estimatedTotalCop,
          paymentStatus,
          paymentMethod,
          hasReceipt: Boolean(validatedReceipt),
        },
        201
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (message.toLowerCase().includes('unique')) {
        return jsonResponse(
          {
            ok: false,
            message: 'Este correo electrónico ya tiene una reserva registrada para este evento.',
            fieldErrors: { correo: 'Ya existe un registro con este correo electrónico.' },
          },
          409
        );
      }
      throw err;
    }
  } catch (err) {
    console.error('Error en /api/register:', err);
    return jsonResponse(
      { ok: false, message: 'No pudimos completar tu reserva en este momento. Intenta nuevamente.' },
      500
    );
  }
};
