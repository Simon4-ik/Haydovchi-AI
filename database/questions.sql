
CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  bilet_id INTEGER NOT NULL,
  question TEXT NOT NULL,
  image_url TEXT,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT,
  option_d TEXT,
  correct_answer TEXT NOT NULL,
  explanation TEXT,
  FOREIGN KEY (bilet_id) REFERENCES bilets(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_questions_bilet_id ON questions(bilet_id);
