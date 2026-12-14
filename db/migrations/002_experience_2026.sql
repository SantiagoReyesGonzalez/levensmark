-- Migration 002: Add ticket counts & total estimate for LEVENSMARK EXPERIENCE 2026

ALTER TABLE registrations ADD COLUMN adults_count INTEGER NOT NULL DEFAULT 1;
ALTER TABLE registrations ADD COLUMN children_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE registrations ADD COLUMN estimated_total_cop INTEGER NOT NULL DEFAULT 70000;

INSERT INTO events (slug, title, subtitle, event_date, event_time, location, modality, status)
VALUES (
  'levensmark-experience-2026',
  'LEVENSMARK EXPERIENCE 2026',
  'Un año termina. Una nueva historia comienza. Vive algo diferente: crece, conecta, disfruta y comparte.',
  'Domingo 27 de diciembre de 2026',
  '8:30 a. m. a 6:00 p. m.',
  'EcoParque Ozagua, Sibaté, Cundinamarca',
  'Presencial · EcoParque Ozagua · Adultos $70.000 / Niños $50.000',
  'open'
)
ON CONFLICT(slug) DO UPDATE SET
  title = excluded.title,
  subtitle = excluded.subtitle,
  event_date = excluded.event_date,
  event_time = excluded.event_time,
  location = excluded.location,
  modality = excluded.modality,
  status = excluded.status;
