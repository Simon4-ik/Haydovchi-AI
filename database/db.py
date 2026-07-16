import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path
from typing import Iterator, Optional


ROOT_DIR = Path(__file__).resolve().parent.parent
DB_DIR = ROOT_DIR / "database"


def _ensure_db_path(url: str) -> Path:
    if url.startswith("sqlite:///"):
        rel_path = url.replace("sqlite:///", "")
        return (ROOT_DIR / rel_path).resolve()
    # default to sqlite file in database/app.db
    return (DB_DIR / "app.db").resolve()


DB_URL = os.getenv("DATABASE_URL", "sqlite:///database/app.db")
DB_PATH = _ensure_db_path(DB_URL)


def _read_sql_file(filename: str) -> str:
    path = DB_DIR / filename
    with open(path, "r", encoding="utf-8") as f:
        return f.read()


def init_db() -> None:
    DB_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    try:
        conn.execute("PRAGMA journal_mode=WAL;")
        conn.execute("PRAGMA foreign_keys=ON;")
        for sql_name in (
            "users.sql",
            "bilets.sql",
            "results.sql",
            "amaliy_exam_places.sql",
            "user_bilet_status.sql",
        ):
            sql = _read_sql_file(sql_name)
            conn.executescript(sql)
        # Migration: ensure questions.option_c / option_d are NULLABLE
        try:
            cur = conn.execute("PRAGMA table_info(questions)")
            cols = cur.fetchall()
            colmap = {r[1]: r for r in cols}
            needs_migration = False
            for name in ("option_c", "option_d"):
                r = colmap.get(name)
                if r and int(r[3] or 0) == 1:  # notnull flag
                    needs_migration = True
            if needs_migration:
                conn.execute("BEGIN")
                conn.executescript(
                    """
                    CREATE TABLE IF NOT EXISTS questions_new (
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
                    INSERT INTO questions_new (id,bilet_id,question,image_url,option_a,option_b,option_c,option_d,correct_answer,explanation)
                      SELECT id,bilet_id,question,image_url,option_a,option_b,option_c,option_d,correct_answer,explanation FROM questions;
                    DROP TABLE questions;
                    ALTER TABLE questions_new RENAME TO questions;
                    CREATE INDEX IF NOT EXISTS idx_questions_bilet_id ON questions(bilet_id);
                    """
                )
                conn.execute("COMMIT")
        except Exception:
            # If pragma or migration fails, proceed; next start can retry
            pass
        conn.commit()
    finally:
        conn.close()


@contextmanager
def db_connection(readonly: bool = False) -> Iterator[sqlite3.Connection]:
    uri = f"file:{DB_PATH}?mode={'ro' if readonly else 'rwc'}"
    conn = sqlite3.connect(uri, uri=True, check_same_thread=False)
    try:
        conn.row_factory = sqlite3.Row
        yield conn
        if not readonly:
            conn.commit()
    finally:
        conn.close()


def get_scalar(conn: sqlite3.Connection, query: str, params: tuple = ()) -> Optional[int]:
    cur = conn.execute(query, params)
    row = cur.fetchone()
    return row[0] if row and len(row) > 0 else None


