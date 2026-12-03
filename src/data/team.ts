import type { ImageMetadata } from 'astro';
import davidImg from '../assets/images/team-david.jpg';
import mariaImg from '../assets/images/team-maria.jpg';

export interface TeamMember {
  name: string;
  role: string;
  focus: string;
  bio: string;
  image: ImageMetadata;
  imageAlt: string;
}

export const TEAM_MEMBERS: TeamMember[] = [
  {
    name: 'David Ramirez',
    role: 'Co-Founder',
    focus: 'Visión, Propósito y Liderazgo',
    bio: 'Impulsor de la visión y el mensaje central de Levensmark: formar personas íntegras capaces de liderar su salud, su hogar, sus finanzas y su propósito con impacto real.',
    image: davidImg,
    imageAlt: 'Retrato de David Ramirez, Co-Founder de Levensmark',
  },
  {
    name: 'Maria Velandia',
    role: 'Co-Founder',
    focus: 'Comunidad, Experiencias y Crecimiento',
    bio: 'Lidera la construcción de comunidad, las experiencias en vivo y el acompañamiento cercano para que cada integrante pase de la inspiración a resultados sostenibles.',
    image: mariaImg,
    imageAlt: 'Retrato de Maria Velandia, Co-Founder de Levensmark',
  },
];
