export interface EventVideoAssets {
  previewUrl: string;
  fullUrl: string;
  durationLabel: string;
}

export interface EventExperiencePillar {
  number: string;
  tag: string;
  title: string;
  description: string;
  imageKey: 'extremos' | 'airelibre' | 'comida' | 'comunidad';
  alt: string;
}

export interface UpcomingEvent {
  slug: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  tentativeDateLabel: string;
  locationLabel: string;
  modalityLabel: string;
  durationLabel: string;
  includedLabel: string;
  highlights: string[];
  ctaLabel: string;
  ctaHref: string;
  video: EventVideoAssets;
}

export const UPCOMING_EVENT: UpcomingEvent = {
  slug: 'experiencia-sin-limites-2027',
  eyebrow: 'Lanzamiento oficial · Cupos limitados',
  title: 'Experiencia Sin Límites',
  subtitle:
    'Una jornada de inmersión total en medio de la naturaleza con juegos extremos en altura, circuitos al aire libre, gastronomía compartida y retos diseñados para romper tus límites junto a la comunidad Levensmark.',
  tentativeDateLabel: 'Fecha tentativa: Febrero 2027 · Por confirmar',
  locationLabel: 'Sede natural reservada · Se revela al confirmar cupo',
  modalityLabel: 'Presencial · Inmersión en naturaleza',
  durationLabel: 'Jornada completa',
  includedLabel: 'Retos extremos · Aire libre · Alimentación incluida',
  highlights: [
    'Juegos extremos y circuitos de aventura en altura para vencer tus miedos',
    'Actividades y dinámicas al aire libre rodeados de naturaleza y fogata',
    'Gastronomía campestre y mesa compartida incluida durante la jornada',
    'Espacios guiados de propósito, liderazgo personal y comunidad Levensmark',
  ],
  ctaLabel: 'Reservar mi cupo',
  ctaHref: '/evento/',
  video: {
    previewUrl: '/media/experiencia-preview.mp4',
    fullUrl: '/media/experiencia-full.mp4',
    durationLabel: '01:16',
  },
};

export const EVENT_EXPERIENCE_PILLARS: EventExperiencePillar[] = [
  {
    number: '01',
    tag: 'Adrenalina real',
    title: 'Juegos Extremos',
    description:
      'Escalada en redes entre árboles gigantes, tobogán de agua y desafíos en altura para transformar el miedo en impulso.',
    imageKey: 'extremos',
    alt: 'Participantes escalando circuitos de cuerdas en altura entre eucaliptos durante la experiencia al aire libre',
  },
  {
    number: '02',
    tag: 'Conexión vital',
    title: 'Aire Libre y Naturaleza',
    description:
      'Senderos ecológicos, dinámicas en campo abierto y espacios alrededor del bosque para desconectarte del ruido diario.',
    imageKey: 'airelibre',
    alt: 'Grupo disfrutando actividades al aire libre y contacto con la naturaleza en reserva campestre',
  },
  {
    number: '03',
    tag: 'Experiencia completa',
    title: 'Comida y Mesa Compartida',
    description:
      'Alimentación incluida pensada para recargar energía, conversar sin afán y celebrar lo vivido alrededor de la mesa.',
    imageKey: 'comida',
    alt: 'Asistentes compartiendo almuerzo campestre al aire libre bajo carpa rodeados de árboles',
  },
  {
    number: '04',
    tag: 'Propósito vivo',
    title: 'Comunidad y Legado',
    description:
      'Vínculos auténticos, mentoría práctica y un cierre memorable con personas que eligen crecer con intención.',
    imageKey: 'comunidad',
    alt: 'Comunidad Levensmark sonriendo reunida en el bosque tras completar los retos de la jornada',
  },
];
