CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  village TEXT,
  best_time TEXT,
  score INTEGER DEFAULT 0,
  completed_bilets INTEGER DEFAULT 0,
  weak_topics TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);

