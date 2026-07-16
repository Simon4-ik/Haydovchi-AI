CREATE TABLE IF NOT EXISTS user_bilet_status (
  user_id INTEGER NOT NULL,
  bilet_id INTEGER NOT NULL,
  finished_at TEXT,
  PRIMARY KEY(user_id, bilet_id),
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY(bilet_id) REFERENCES bilets(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_user_bilet_status_user ON user_bilet_status(user_id);
