export interface NavLink {
  label: string;
  href: string;
}

export interface FooterColumn {
  title: string;
  links: Array<{ label: string; href: string }>;
}

export const SITE = {
  name: 'Levensmark',
  tagline: 'Comunidad · Propósito · Legado',
  description:
    'En Levensmark empoderamos personas para reconectar con su propósito, fortalecer su salud, familia, finanzas y espiritualidad, y dejar una huella duradera.',
  url: 'https://levensmark.com',
  // TODO: Actualizar correo oficial de contacto cuando esté configurado el buzón corporativo.
  contactEmail: 'contacto@levensmark.com',
  country: 'Colombia',
  address: 'Calle 15 No 11-27 este · Colombia',
};

/**
 * Soporte nativo para video en el Hero:
 * Cuando tengan un clip MP4 limpio (sin textos quemados de CapCut), colócalo en `public/media/hero.mp4`
 * y asigna `heroVideoUrl: '/media/hero.mp4'`. Mientras sea null, se mostrará la fotografía editorial.
 */
export const SITE_MEDIA = {
  heroVideoUrl: null as string | null,
};

export const NAV_LINKS: NavLink[] = [
  { label: 'Propósito', href: '/#proposito' },
  { label: 'Experiencias', href: '/#experiencias' },
  { label: 'Pilares', href: '/#pilares' },
  { label: 'Evento', href: '/evento/' },
  { label: 'Equipo', href: '/#equipo' },
];

export const HEADER_CTA = {
  label: 'Reservar cupo',
  href: '/evento/',
};

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: 'Levensmark',
    links: [
      { label: 'Propósito', href: '/#proposito' },
      { label: 'Los 4 Pilares', href: '/#pilares' },
      { label: 'Nuestro Equipo', href: '/#equipo' },
      { label: 'Comunidad', href: '/#comunidad' },
    ],
  },
  {
    title: 'Experiencias',
    links: [
      { label: 'Experiencia Sin Límites', href: '/evento/' },
      { label: 'Retiros y Comunidad', href: '/#experiencias' },
      { label: 'El Libro Levensmark', href: '/#experiencias' },
      { label: 'Lista Prioritaria', href: '/#comunidad' },
    ],
  },
  {
    title: 'Legal y Ayuda',
    links: [
      { label: 'Política de Privacidad', href: '/politica-privacidad/' },
      { label: 'Tratamiento de Datos', href: '/politica-privacidad/#derechos' },
      { label: 'Inscribirme al Evento', href: '/evento/' },
    ],
  },
];
