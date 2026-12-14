import { z } from 'zod';

interface Env {
  DB?: D1Database;
}

const ADULT_PRICE_COP = 70000;
const CHILD_PRICE_COP = 50000;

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

    try {
      const result = await db
        .prepare(
          `INSERT INTO registrations (
            event_id, full_name, email, city, age, phone,
            adults_count, children_count, estimated_total_cop,
            referral_source, interest, knows_levensmark,
            wants_book_preview, accepts_updates, accepts_image, accepts_privacy
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'no_especificado', 0, 1, 0, ?)`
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
          data.aceptaPolitica ? 1 : 0
        )
        .run();

      return jsonResponse(
        {
          ok: true,
          message: '¡Tu lugar en LEVENSMARK EXPERIENCE 2026 quedó reservado!',
          registrationId: result.meta?.last_row_id ?? null,
          adultsCount: data.adultos,
          childrenCount: data.ninos,
          estimatedTotalCop,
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
