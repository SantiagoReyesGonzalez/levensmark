import type { ImageMetadata } from 'astro';
import summitImg from '../assets/images/manifesto-summit.png';
import retiroImg from '../assets/images/exp-retiro.jpg';
import libroImg from '../assets/images/exp-libro.jpg';
import escuelaImg from '../assets/images/pillar-finanzas-human.jpg';

export interface ExperienceCard {
  id: string;
  tag: string;
  title: string;
  tagline: string;
  href: string;
  action?: 'book-modal';
  image: ImageMetadata;
  imageAlt: string;
}

export const EXPERIENCES: ExperienceCard[] = [
  {
    id: 'experience-2026',
    tag: '27 Dic · EcoParque Ozagua',
    title: 'Experience 2026',
    tagline: 'Un año termina, una nueva historia comienza. Vive aventura, integración y conferencia.',
    href: '/experience-2026/',
    image: retiroImg,
    imageAlt: 'Comunidad celebrando al aire libre en una experiencia Levensmark en la naturaleza',
  },
  {
    id: 'encuentros',
    tag: 'Próximamente',
    title: 'Encuentros en Vivo',
    tagline: 'Experiencias presenciales y virtuales para despertar tu propósito.',
    href: '/#comunidad',
    image: summitImg,
    imageAlt: 'Persona en la cima contemplando el horizonte dorado al amanecer',
  },
  {
    id: 'libro',
    tag: 'En desarrollo',
    title: 'El Libro Levensmark',
    tagline:
      'Estamos trabajando en él. Muy pronto tendrás principios de propósito, finanzas y legado en tus manos.',
    href: '#libro-proximamente',
    action: 'book-modal',
    image: libroImg,
    imageAlt: 'Manos sobre un libro abierto iluminado por luz cálida de tarde',
  },
  {
    id: 'escuela',
    tag: 'Próximamente',
    title: 'Escuela de Vida',
    tagline: 'Formación práctica y podcast para cada etapa de tu camino.',
    href: '/#comunidad',
    image: escuelaImg,
    imageAlt: 'Pareja planificando sus metas con claridad y paz financiera',
  },
];
