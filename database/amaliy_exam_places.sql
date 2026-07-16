CREATE TABLE IF NOT EXISTS amaliy_exam_places (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT,
  phone TEXT
);

CREATE INDEX IF NOT EXISTS idx_amaliy_exam_places_name ON amaliy_exam_places(name);
