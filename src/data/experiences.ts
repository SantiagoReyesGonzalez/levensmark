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
  image: ImageMetadata;
  imageAlt: string;
}

export const EXPERIENCES: ExperienceCard[] = [
  {
    id: 'retiro-sin-limites',
    tag: 'Inscripciones abiertas',
    title: 'Experiencia Sin Límites',
    tagline: 'Desafía tu mente, rompe barreras y activa tu propósito al aire libre.',
    href: '/evento/',
    image: retiroImg,
    imageAlt: 'Comunidad joven celebrando al aire libre en un retiro de montaña',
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
    tag: 'Acceso anticipado',
    title: 'El Libro Levensmark',
    tagline: 'Principios de propósito, finanzas y legado en tus manos.',
    href: '/#comunidad',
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
