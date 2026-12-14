import { UPCOMING_EVENT } from './event';
import { SITE } from './site';
import { TEAM_MEMBERS } from './team';

export type JsonLdSchema = Record<string, unknown>;

export function normalizeCanonicalPath(path: string): string {
  if (!path || path === '/') return '/';
  const withLeadingSlash = path.startsWith('/') ? path : `/${path}`;
  return withLeadingSlash.endsWith('/') ? withLeadingSlash : `${withLeadingSlash}/`;
}

export function buildOrganizationSchema(): JsonLdSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE.url}/#organization`,
    name: SITE.name,
    url: `${SITE.url}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE.url}/favicon.png`,
    },
    image: `${SITE.url}/og/levensmark-home.jpg`,
    description: SITE.description,
    email: SITE.contactEmail,
    areaServed: {
      '@type': 'Country',
      name: 'Colombia',
    },
    founder: TEAM_MEMBERS.map((member) => ({
      '@type': 'Person',
      name: member.name,
      jobTitle: member.role,
    })),
  };
}

export function buildWebsiteSchema(): JsonLdSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE.url}/#website`,
    name: SITE.name,
    url: `${SITE.url}/`,
    inLanguage: 'es-CO',
    description: SITE.description,
    publisher: {
      '@id': `${SITE.url}/#organization`,
    },
  };
}

export function buildEventVideoSchema(): JsonLdSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: `${UPCOMING_EVENT.title} — Video oficial | ${SITE.name}`,
    description: UPCOMING_EVENT.subtitle,
    thumbnailUrl: [`${SITE.url}/og/levensmark-experience-2026.jpg`],
    contentUrl: `${SITE.url}${UPCOMING_EVENT.video.fullUrl}`,
    uploadDate: '2026-12-03T18:00:00Z',
    duration: 'PT1M16S',
    inLanguage: 'es-CO',
    publisher: {
      '@id': `${SITE.url}/#organization`,
    },
  };
}

export function buildUpcomingEventSchema(): JsonLdSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: UPCOMING_EVENT.title,
    description: `${UPCOMING_EVENT.campaignConcept} ${UPCOMING_EVENT.slogan} ${UPCOMING_EVENT.subtitle}`,
    startDate: UPCOMING_EVENT.isoStartDate,
    endDate: UPCOMING_EVENT.isoEndDate,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    inLanguage: 'es-CO',
    url: `${SITE.url}/experience-2026/`,
    image: [`${SITE.url}/og/levensmark-experience-2026.jpg`],
    location: {
      '@type': 'Place',
      name: UPCOMING_EVENT.locationName,
      address: {
        '@type': 'PostalAddress',
        streetAddress: UPCOMING_EVENT.locationName,
        addressLocality: 'Sibaté',
        addressRegion: 'Cundinamarca',
        addressCountry: 'CO',
      },
      hasMap: UPCOMING_EVENT.mapsUrl,
    },
    offers: [
      {
        '@type': 'Offer',
        name: 'Entrada Adultos',
        price: UPCOMING_EVENT.pricing.adultCop,
        priceCurrency: 'COP',
        availability: 'https://schema.org/InStock',
        url: `${SITE.url}/experience-2026/#reservar`,
      },
      {
        '@type': 'Offer',
        name: 'Entrada Niños (5+ años)',
        price: UPCOMING_EVENT.pricing.childCop,
        priceCurrency: 'COP',
        availability: 'https://schema.org/InStock',
        url: `${SITE.url}/experience-2026/#reservar`,
      },
    ],
    organizer: {
      '@type': 'Organization',
      name: SITE.name,
      url: `${SITE.url}/`,
    },
  };
}

export function buildBreadcrumbSchema(items: Array<{ name: string; path: string }>): JsonLdSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: new URL(normalizeCanonicalPath(item.path), SITE.url).toString(),
    })),
  };
}
