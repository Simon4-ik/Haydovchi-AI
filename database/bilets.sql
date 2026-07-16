CREATE TABLE IF NOT EXISTS bilets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  bilet_number INTEGER NOT NULL UNIQUE,
  title TEXT,
  description TEXT
);

CREATE INDEX IF NOT EXISTS idx_bilets_bilet_number ON bilets(bilet_number);
