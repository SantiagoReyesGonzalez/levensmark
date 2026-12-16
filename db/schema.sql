-- Levensmark Multi-Event Community & Experiences Schema (Cloudflare D1 / SQLite)

CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT,
  event_date TEXT,
  event_time TEXT,
  location TEXT,
  modality TEXT NOT NULL DEFAULT 'Presencial · Naturaleza',
  capacity INTEGER,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS registrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  city TEXT NOT NULL,
  age INTEGER NOT NULL,
  phone TEXT NOT NULL,
  adults_count INTEGER NOT NULL DEFAULT 1,
  children_count INTEGER NOT NULL DEFAULT 0,
  estimated_total_cop INTEGER NOT NULL DEFAULT 70000,
  referral_source TEXT NOT NULL DEFAULT 'no_especificado',
  interest TEXT,
  knows_levensmark TEXT NOT NULL DEFAULT 'no_especificado',
  wants_book_preview INTEGER NOT NULL DEFAULT 0,
  accepts_updates INTEGER NOT NULL DEFAULT 1,
  accepts_image INTEGER NOT NULL DEFAULT 0,
  accepts_privacy INTEGER NOT NULL DEFAULT 1,
  payment_method TEXT NOT NULL DEFAULT 'pendiente',
  payment_status TEXT NOT NULL DEFAULT 'unpaid',
  payment_reference TEXT,
  receipt_filename TEXT,
  receipt_mime TEXT,
  receipt_size INTEGER,
  payment_reviewed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  UNIQUE (event_id, email)
);

CREATE TABLE IF NOT EXISTS payment_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  require_payment_proof INTEGER NOT NULL DEFAULT 1,
  nequi_enabled INTEGER NOT NULL DEFAULT 1,
  nequi_number TEXT NOT NULL DEFAULT '',
  nequi_holder TEXT NOT NULL DEFAULT 'Levensmark',
  nequi_qr_data TEXT,
  daviplata_enabled INTEGER NOT NULL DEFAULT 1,
  daviplata_number TEXT NOT NULL DEFAULT '',
  daviplata_holder TEXT NOT NULL DEFAULT 'Levensmark',
  daviplata_qr_data TEXT,
  instructions TEXT NOT NULL DEFAULT 'Realiza la transferencia por el valor exacto de tus entradas y adjunta la captura o comprobante para confirmar tu cupo.',
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS payment_receipts (
  registration_id INTEGER PRIMARY KEY,
  mime_type TEXT NOT NULL,
  filename TEXT NOT NULL,
  data_base64 TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (registration_id) REFERENCES registrations(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS community_subscribers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  source TEXT NOT NULL DEFAULT 'home-cta',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_registrations_event_id ON registrations(event_id);
CREATE INDEX IF NOT EXISTS idx_registrations_created_at ON registrations(created_at);
CREATE INDEX IF NOT EXISTS idx_registrations_payment_status ON registrations(payment_status);
CREATE INDEX IF NOT EXISTS idx_subscribers_created_at ON community_subscribers(created_at);

INSERT OR IGNORE INTO payment_settings (id, require_payment_proof) VALUES (1, 1);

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
