export interface UpcomingEvent {
  slug: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  tentativeDateLabel: string;
  locationLabel: string;
  modalityLabel: string;
  durationLabel: string;
  highlights: string[];
  ctaLabel: string;
  ctaHref: string;
}

export const UPCOMING_EVENT: UpcomingEvent = {
  slug: 'experiencia-sin-limites-2027',
  eyebrow: 'Próxima experiencia · Cupos limitados',
  title: 'Experiencia Sin Límites',
  subtitle:
    'Desafía tu mente, rompe barreras y supera tus miedos en una jornada inmersiva en la naturaleza junto a la comunidad Levensmark.',
  // Fecha tentativa pública (nunca exponer sede privada ni ciudad en archivos públicos)
  tentativeDateLabel: 'Fecha tentativa: Febrero 2027 · Por confirmar',
  locationLabel: 'Sede natural reservada · Se revela al confirmar cupo',
  modalityLabel: 'Presencial · Inmersión en naturaleza',
  durationLabel: 'Jornada completa',
  highlights: [
    'Dinámicas vivenciales al aire libre para superar límites mentales y miedos',
    'Espacios guiados de propósito, liderazgo personal y conexión auténtica',
    'Cupos limitados con asignación directa de ubicación privada al confirmar asistencia',
  ],
  ctaLabel: 'Reservar mi cupo',
  ctaHref: '/evento',
};
