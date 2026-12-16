-- Migration 003: Manual payments (Nequi / DaviPlata QR & numbers), receipt uploads & admin verification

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

INSERT OR IGNORE INTO payment_settings (id, require_payment_proof) VALUES (1, 1);

ALTER TABLE registrations ADD COLUMN payment_method TEXT NOT NULL DEFAULT 'pendiente';
ALTER TABLE registrations ADD COLUMN payment_status TEXT NOT NULL DEFAULT 'unpaid';
ALTER TABLE registrations ADD COLUMN payment_reference TEXT;
ALTER TABLE registrations ADD COLUMN receipt_filename TEXT;
ALTER TABLE registrations ADD COLUMN receipt_mime TEXT;
ALTER TABLE registrations ADD COLUMN receipt_size INTEGER;
ALTER TABLE registrations ADD COLUMN payment_reviewed_at TEXT;

CREATE INDEX IF NOT EXISTS idx_registrations_payment_status ON registrations(payment_status);

CREATE TABLE IF NOT EXISTS payment_receipts (
  registration_id INTEGER PRIMARY KEY,
  mime_type TEXT NOT NULL,
  filename TEXT NOT NULL,
  data_base64 TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (registration_id) REFERENCES registrations(id) ON DELETE CASCADE
);
