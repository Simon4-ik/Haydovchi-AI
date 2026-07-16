"""Export the SQLite question bank to public/data/questions.json for the web app.

Run from project root:  python database/export_questions.py
"""
from __future__ import annotations

import json
import sqlite3
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DB_PATH = ROOT / "database" / "app.db"
OUT_PATH = ROOT / "public" / "data" / "questions.json"

LETTER_TO_KEY = {"a": "option_a", "b": "option_b", "c": "option_c", "d": "option_d"}


def normalize_image_url(raw: str | None) -> str | None:
    if not raw:
        return None
    s = raw.strip().lstrip("./").lstrip("/")
    if not s:
        return None
    # DB stores values like "media/1.png" — serve them at site root.
    return "/" + s


def main() -> int:
    if not DB_PATH.exists():
        print(f"DB not found: {DB_PATH}", file=sys.stderr)
        return 1

    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row

    bilets = [
        {
            "number": row["bilet_number"],
            "title": (row["title"] or "").strip() or None,
            "description": (row["description"] or "").strip() or None,
        }
        for row in conn.execute(
            "SELECT bilet_number, title, description FROM bilets ORDER BY bilet_number ASC"
        ).fetchall()
    ]

    questions: list[dict] = []
    skipped = 0

    rows = conn.execute(
        """
        SELECT q.id, q.question, q.image_url,
               q.option_a, q.option_b, q.option_c, q.option_d,
               q.correct_answer, q.explanation,
               b.bilet_number
        FROM questions q
        JOIN bilets b ON b.id = q.bilet_id
        ORDER BY b.bilet_number ASC, q.id ASC
        """
    ).fetchall()

    for r in rows:
        letter = (r["correct_answer"] or "").strip().lower()
        if letter not in LETTER_TO_KEY:
            skipped += 1
            continue

        ordered: list[tuple[str, str]] = []  # (letter, text)
        for L in ("a", "b", "c", "d"):
            val = r[LETTER_TO_KEY[L]]
            if val is None:
                continue
            text = str(val).strip()
            if not text:
                continue
            ordered.append((L, text))

        if len(ordered) < 2:
            skipped += 1
            continue

        try:
            correct_index = next(i for i, (L, _) in enumerate(ordered) if L == letter)
        except StopIteration:
            skipped += 1
            continue

        questions.append(
            {
                "id": str(r["id"]),
                "biletNumber": int(r["bilet_number"]),
                "text": (r["question"] or "").strip(),
                "imageUrl": normalize_image_url(r["image_url"]),
                "options": [text for _, text in ordered],
                "correctOptionIndex": correct_index,
                "explanation": (r["explanation"] or "").strip() or None,
            }
        )

    conn.close()

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump({"bilets": bilets, "questions": questions}, f, ensure_ascii=False)

    print(f"Wrote {len(questions)} questions across {len(bilets)} bilets to {OUT_PATH}")
    if skipped:
        print(f"Skipped {skipped} rows with missing/invalid correct_answer.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
