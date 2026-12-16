export interface NavLink {
  label: string;
  href: string;
  featured?: boolean;
}

export type SiteLinkAction = 'book-modal' | 'registration-modal';

export interface FooterColumn {
  title: string;
  links: Array<{ label: string; href: string; action?: SiteLinkAction }>;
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

export const SITE_MEDIA = {
  heroVideoUrl: null as string | null,
};

export const NAV_LINKS: NavLink[] = [
  { label: 'Experience 2026', href: '/experience-2026/', featured: true },
  { label: 'Propósito', href: '/#proposito' },
  { label: 'Experiencias', href: '/#experiencias' },
  { label: 'Pilares', href: '/#pilares' },
  { label: 'Método', href: '/#metodo' },
];

export const HEADER_CTA: { label: string; href: string; action?: SiteLinkAction } = {
  label: 'Reservar lugar',
  href: '/experience-2026/#reservar',
  action: 'registration-modal',
};

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: 'Levensmark',
    links: [
      { label: 'Propósito', href: '/#proposito' },
      { label: 'Los 4 Pilares', href: '/#pilares' },
      { label: 'Nuestro Método', href: '/#metodo' },
      { label: 'Comunidad', href: '/#comunidad' },
    ],
  },
  {
    title: 'Experiencias',
    links: [
      { label: 'Levensmark Experience 2026', href: '/experience-2026/' },
      { label: 'Retiros y Comunidad', href: '/#experiencias' },
      { label: 'El Libro Levensmark', href: '/#experiencias', action: 'book-modal' },
      { label: 'Lista Prioritaria', href: '/#comunidad' },
    ],
  },
  {
    title: 'Legal y Ayuda',
    links: [
      { label: 'Política de Privacidad', href: '/politica-privacidad/' },
      { label: 'Tratamiento de Datos', href: '/politica-privacidad/#derechos' },
      { label: 'Reservar para el 27 de Dic', href: '/experience-2026/#reservar', action: 'registration-modal' },
    ],
  },
];
