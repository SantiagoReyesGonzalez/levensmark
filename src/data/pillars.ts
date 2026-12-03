import type { ImageMetadata } from 'astro';
import saludImg from '../assets/images/pillar-salud-human.jpg';
import familiaImg from '../assets/images/pillar-familia.jpg';
import finanzasImg from '../assets/images/pillar-finanzas-human.jpg';
import espiritualidadImg from '../assets/images/pillar-espiritualidad-human.jpg';

export interface Pillar {
  id: 'salud' | 'familia' | 'finanzas' | 'espiritualidad';
  title: string;
  tagline: string;
  description: string;
  image: ImageMetadata;
  imageAlt: string;
}

export const PILLARS: Pillar[] = [
  {
    id: 'salud',
    title: 'Salud',
    tagline: 'Tu cuerpo, tu templo.',
    description:
      'Construye vitalidad real con movimiento diario, descanso intencional y energía física capaz de sostener una vida con propósito.',
    image: saludImg,
    imageAlt: 'Hombre y mujer sonriendo al aire libre después de entrenar al amanecer',
  },
  {
    id: 'familia',
    title: 'Familia',
    tagline: 'Tu vínculo, tu poder.',
    description:
      'Fortalece tu hogar con presencia genuina, acuerdos claros y comunicación honesta que trasciende generaciones.',
    image: familiaImg,
    imageAlt: 'Familia caminando junta en un campo iluminado por el atardecer',
  },
  {
    id: 'finanzas',
    title: 'Finanzas',
    tagline: 'Tus sueños, tus metas.',
    description:
      'Ordena tu economía y multiplica con sabiduría mediante principios bíblicos prácticos para vivir en libertad sin esclavizarte al dinero.',
    image: finanzasImg,
    imageAlt: 'Pareja sonriendo mientras planifica sus metas financieras en una mesa con luz de mañana',
  },
  {
    id: 'espiritualidad',
    title: 'Espiritualidad',
    tagline: 'Tu corazón, tu guía.',
    description:
      'Encuentra paz interior, identidad y dirección caminando en una fe viva que convierte tus convicciones en servicio real.',
    image: espiritualidadImg,
    imageAlt: 'Grupo de amigos reunidos al atardecer en un momento de gratitud y reflexión',
  },
];
