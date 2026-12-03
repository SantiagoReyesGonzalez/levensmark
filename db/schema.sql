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
  referral_source TEXT NOT NULL DEFAULT 'no_especificado',
  interest TEXT,
  knows_levensmark TEXT NOT NULL DEFAULT 'no_especificado',
  wants_book_preview INTEGER NOT NULL DEFAULT 0,
  accepts_updates INTEGER NOT NULL DEFAULT 1,
  accepts_image INTEGER NOT NULL DEFAULT 0,
  accepts_privacy INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  UNIQUE (event_id, email)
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
CREATE INDEX IF NOT EXISTS idx_subscribers_created_at ON community_subscribers(created_at);

INSERT OR IGNORE INTO events (slug, title, subtitle, event_date, event_time, location, modality, status)
VALUES (
  'experiencia-sin-limites-2027',
  'Experiencia Sin Límites',
  'Inmersión presencial al aire libre para desafiar tu mente, romper barreras y activar tu propósito en comunidad.',
  'Fecha tentativa: Febrero 2027 · Por confirmar',
  'Jornada completa · Por confirmar',
  'Entorno natural reservado',
  'Presencial · Naturaleza',
  'open'
);
