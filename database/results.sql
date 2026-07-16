CREATE TABLE IF NOT EXISTS results (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL,
  bilet_id INTEGER,
  question_id INTEGER,
  user_answer TEXT NOT NULL,
  is_correct INTEGER NOT NULL,
  date TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id),
  FOREIGN KEY(bilet_id) REFERENCES bilets(id),
  FOREIGN KEY(question_id) REFERENCES questions(id)
);

CREATE INDEX IF NOT EXISTS idx_results_user_date ON results(user_id, date);

