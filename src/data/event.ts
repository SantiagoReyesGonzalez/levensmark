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
  imageKey: 'crece' | 'conecta' | 'disfruta' | 'comparte';
  alt: string;
}

export interface EventPricing {
  adultCop: number;
  adultLabel: string;
  childCop: number;
  childLabel: string;
  childAgeNote: string;
  adventureAgeNote: string;
}

export interface EventKeynote {
  eyebrow: string;
  title: string;
  subtitle: string;
  description: string;
}

export interface UpcomingEvent {
  slug: string;
  eyebrow: string;
  campaignConcept: string;
  campaignSubconcept: string;
  title: string;
  slogan: string;
  sloganDetail: string;
  subtitle: string;
  dateLabel: string;
  dateShortLabel: string;
  isoStartDate: string;
  isoEndDate: string;
  timeLabel: string;
  timeNote: string;
  locationName: string;
  locationFull: string;
  mapsUrl: string;
  modalityLabel: string;
  pricing: EventPricing;
  keynote: EventKeynote;
  includedItems: string[];
  highlights: string[];
  ctaLabel: string;
  ctaHref: string;
  reserveHref: string;
  video: EventVideoAssets;
}

export const UPCOMING_EVENT: UpcomingEvent = {
  slug: 'levensmark-experience-2026',
  eyebrow: 'Evento de cierre de año · Domingo 27 de diciembre de 2026',
  campaignConcept: 'Un año termina. Una nueva historia comienza.',
  campaignSubconcept: 'No termines el año como cualquier otro. Comienza el siguiente como nunca antes.',
  title: 'LEVENSMARK EXPERIENCE 2026',
  slogan: 'Vive algo diferente.',
  sloganDetail: 'Crece, conecta, disfruta y prepárate para un nuevo comienzo.',
  subtitle:
    'Un día para dejar atrás la rutina, compartir con quienes más quieres, disfrutar de la naturaleza, vivir aventuras, conocer nuevas personas y dedicar tiempo a tu crecimiento personal.',
  dateLabel: 'Domingo 27 de diciembre de 2026',
  dateShortLabel: '27 Dic 2026',
  isoStartDate: '2026-12-27T08:30:00-05:00',
  isoEndDate: '2026-12-27T18:00:00-05:00',
  timeLabel: '8:30 a. m. a 6:00 p. m.',
  timeNote: 'Registro desde las 8:30 a. m. · Inicio de actividades 9:00 a. m.',
  locationName: 'EcoParque Ozagua',
  locationFull: 'EcoParque Ozagua, Sibaté, Cundinamarca',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=EcoParque+Ozagua+Sibate+Cundinamarca',
  modalityLabel: 'Presencial · Naturaleza, aventura y conferencia',
  pricing: {
    adultCop: 70000,
    adultLabel: '$70.000 COP',
    childCop: 50000,
    childLabel: '$50.000 COP',
    childAgeNote: 'A partir de los 5 años · Incluye menú infantil y actividades apropiadas para su edad',
    adventureAgeNote:
      'Edad recomendada para actividades de aventura: mayores de 5 años, sujeta a las condiciones de cada actividad.',
  },
  keynote: {
    eyebrow: 'Conferencia principal',
    title: 'NO DEJES TU VIDA EN AUTOMÁTICO',
    subtitle: 'Cinco decisiones que pueden cambiar tu futuro.',
    description:
      'El componente de reflexión y crecimiento personal de la experiencia: una pausa real para revisar lo que viviste en 2026 y elegir con intención el rumbo de tu próximo año en propósito, familia, salud y finanzas.',
  },
  includedItems: [
    'Conferencia de crecimiento personal',
    'Actividades de integración',
    'Refrigerios',
    'Almuerzo',
    'Actividades de aventura en el parque',
    'Acompañamiento de instructor',
    'Equipos de seguridad',
    'Seguro para las actividades',
  ],
  highlights: [
    'Conferencia principal: NO DEJES TU VIDA EN AUTOMÁTICO',
    'Actividades de aventura en el parque con instructor, equipos de seguridad y seguro',
    'Refrigerios y almuerzo incluidos (menú infantil para niños)',
    'Espacios de integración para familia, pareja y amigos en EcoParque Ozagua',
  ],
  ctaLabel: 'Reservar mi lugar',
  ctaHref: '/experience-2026/',
  reserveHref: '/experience-2026/#reservar',
  video: {
    previewUrl: '/media/experiencia-preview.mp4',
    fullUrl: '/media/experiencia-full.mp4',
    durationLabel: '01:16',
  },
};

export const EVENT_EXPERIENCE_PILLARS: EventExperiencePillar[] = [
  {
    number: '01',
    tag: 'Conferencia',
    title: 'CRECE',
    description:
      'Una conferencia para reflexionar sobre las decisiones que pueden transformar nuestro futuro: No dejes tu vida en automático.',
    imageKey: 'crece',
    alt: 'Conferencista en escenario inspirando al público durante una experiencia Levensmark',
  },
  {
    number: '02',
    tag: 'Comunidad',
    title: 'CONECTA',
    description:
      'Espacios intencionales para compartir, conocer personas nuevas con tus mismos valores y fortalecer relaciones reales.',
    imageKey: 'conecta',
    alt: 'Comunidad Levensmark sonriendo reunida en el bosque tras completar los retos de la jornada',
  },
  {
    number: '03',
    tag: 'Naturaleza y aventura',
    title: 'DISFRUTA',
    description:
      'Un día entero de naturaleza, diversión y aventura en EcoParque Ozagua con acompañamiento de instructor y equipos de seguridad.',
    imageKey: 'disfruta',
    alt: 'Participantes escalando circuitos de cuerdas en altura entre eucaliptos en EcoParque Ozagua',
  },
  {
    number: '04',
    tag: 'Familia, pareja y amigos',
    title: 'COMPARTE',
    description:
      'Momentos especiales alrededor de la mesa con refrigerios y almuerzo incluidos junto a quienes más quieres.',
    imageKey: 'comparte',
    alt: 'Familias y amigos compartiendo almuerzo campestre al aire libre en reserva natural',
  },
];
