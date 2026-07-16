from __future__ import annotations

import math
import sqlite3
from typing import Any, Dict, List, Optional, Tuple

from .db import db_connection


class UsersRepo:
    @staticmethod
    def upsert_user(user_id: int, name: str, village: Optional[str], best_time: Optional[str]) -> None:
        with db_connection() as conn:
            conn.execute(
                """
                INSERT INTO users(id, name, village, best_time)
                VALUES(?, ?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET
                   name=excluded.name,
                   village=excluded.village,
                   best_time=excluded.best_time
                """,
                (user_id, name, village, best_time),
            )

    @staticmethod
    def get_user(user_id: int) -> Optional[sqlite3.Row]:
        with db_connection(True) as conn:
            cur = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,))
            return cur.fetchone()

    @staticmethod
    def update_fields(user_id: int, **fields: Any) -> None:
        if not fields:
            return
        keys = ", ".join(f"{k} = ?" for k in fields.keys())
        values = list(fields.values()) + [user_id]
        with db_connection() as conn:
            conn.execute(f"UPDATE users SET {keys} WHERE id = ?", values)

    @staticmethod
    def list_with_best_time() -> List[sqlite3.Row]:
        with db_connection(True) as conn:
            cur = conn.execute("SELECT id, name, best_time FROM users WHERE best_time IS NOT NULL")
            return cur.fetchall()


class BiletsRepo:
    @staticmethod
    def list_bilets() -> List[sqlite3.Row]:
        with db_connection(True) as conn:
            cur = conn.execute("SELECT id, bilet_number, title, description FROM bilets ORDER BY bilet_number ASC")
            return cur.fetchall()

    @staticmethod
    def get_bilet_info(bilet_number: int) -> Optional[sqlite3.Row]:
        with db_connection(True) as conn:
            cur = conn.execute(
                "SELECT id, bilet_number, title, description FROM bilets WHERE bilet_number = ?",
                (bilet_number,),
            )
            return cur.fetchone()

    @staticmethod
    def get_bilet_questions(bilet_number: int) -> List[sqlite3.Row]:
        with db_connection(True) as conn:
            cur = conn.execute(
                """
                SELECT q.*, b.bilet_number, b.id as bilet_id_in_bilets
                FROM questions q
                JOIN bilets b ON q.bilet_id = b.id
                WHERE b.bilet_number = ?
                ORDER BY q.id ASC
                """,
                (bilet_number,),
            )
            return cur.fetchall()

    @staticmethod
    def get_random_questions(limit: int) -> List[sqlite3.Row]:
        with db_connection(True) as conn:
            cur = conn.execute(
                """
                SELECT q.*, b.bilet_number, b.id as bilet_id_in_bilets
                FROM questions q
                JOIN bilets b ON q.bilet_id = b.id
                ORDER BY RANDOM() LIMIT ?
                """,
                (limit,),
            )
            return cur.fetchall()

    @staticmethod
    def count_questions() -> int:
        with db_connection(True) as conn:
            cur = conn.execute("SELECT COUNT(*) FROM questions")
            return int(cur.fetchone()[0])

    @staticmethod
    def get_bilet_id(bilet_number: int) -> Optional[int]:
        """Get bilets.id from bilet_number"""
        with db_connection(True) as conn:
            cur = conn.execute("SELECT id FROM bilets WHERE bilet_number = ?", (bilet_number,))
            row = cur.fetchone()
            return int(row[0]) if row else None


class UserBiletStatusRepo:
    @staticmethod
    def mark_finished(user_id: int, bilet_id: int) -> None:
        with db_connection() as conn:
            conn.execute(
                """
                INSERT INTO user_bilet_status(user_id, bilet_id, finished_at)
                VALUES(?, ?, CURRENT_TIMESTAMP)
                ON CONFLICT(user_id, bilet_id) DO UPDATE SET finished_at = excluded.finished_at
                """,
                (user_id, bilet_id),
            )

    @staticmethod
    def list_finished(user_id: int) -> List[sqlite3.Row]:
        with db_connection(True) as conn:
            cur = conn.execute(
                """
                SELECT ubs.bilet_id, b.bilet_number, b.title, ubs.finished_at
                FROM user_bilet_status ubs
                JOIN bilets b ON b.id = ubs.bilet_id
                WHERE ubs.user_id = ?
                ORDER BY b.bilet_number ASC
                """,
                (user_id,),
            )
            return cur.fetchall()


class ResultsRepo:
    @staticmethod
    def record_answer(
        user_id: int,
        bilet_id: Optional[int],
        question_id: Optional[int],
        user_answer: str,
        is_correct: bool,
    ) -> None:
        with db_connection() as conn:
            conn.execute(
                """
                INSERT INTO results(user_id, bilet_id, question_id, user_answer, is_correct)
                VALUES(?, ?, ?, ?, ?)
                """,
                (user_id, bilet_id, question_id, user_answer, 1 if is_correct else 0),
            )

    @staticmethod
    def get_user_wrong_answers(user_id: int, limit: int = 50) -> List[sqlite3.Row]:
        with db_connection(True) as conn:
            cur = conn.execute(
                "SELECT * FROM results WHERE user_id = ? AND is_correct = 0 ORDER BY date DESC LIMIT ?",
                (user_id, limit),
            )
            return cur.fetchall()

    @staticmethod
    def get_bilet_wrong_answers(user_id: int, bilet_id: int) -> List[sqlite3.Row]:
        with db_connection(True) as conn:
            cur = conn.execute(
                """
                WITH latest_wrong AS (
                    SELECT question_id, MAX(date) AS max_date
                    FROM results
                    WHERE user_id = ? AND bilet_id = ? AND is_correct = 0
                    GROUP BY question_id
                )
                SELECT r.date,
                       r.user_answer,
                       q.question,
                       q.image_url,
                       q.option_a,
                       q.option_b,
                       q.option_c,
                       q.option_d,
                       q.correct_answer,
                       q.explanation
                FROM latest_wrong lw
                JOIN results r ON r.question_id = lw.question_id AND r.date = lw.max_date
                JOIN questions q ON q.id = r.question_id
                WHERE r.user_id = ? AND r.bilet_id = ?
                ORDER BY r.date DESC
                LIMIT 10
                """,
                (user_id, bilet_id, user_id, bilet_id),
            )
            return cur.fetchall()

    @staticmethod
    def get_user_stats(user_id: int) -> Dict[str, int]:
        with db_connection(True) as conn:
            cur = conn.execute("SELECT COUNT(*), SUM(is_correct) FROM results WHERE user_id = ?", (user_id,))
            total, correct = cur.fetchone()
            return {"total": int(total or 0), "correct": int(correct or 0)}

    @staticmethod
    def get_bilet_stats(user_id: int, bilet_id: int) -> Dict[str, int]:
        with db_connection(True) as conn:
            cur = conn.execute(
                "SELECT COUNT(*), SUM(is_correct) FROM results WHERE user_id = ? AND bilet_id = ?",
                (user_id, bilet_id),
            )
            total, correct = cur.fetchone()
            total_i = int(total or 0)
            correct_i = int(correct or 0)
            return {"correct": correct_i, "wrong": max(0, total_i - correct_i)}

    @staticmethod
    def _period_where_clause(period: str) -> str:
        period_key = (period or "all").lower()
        if period_key == "day":
            return "WHERE DATE(r.date, 'localtime') = DATE('now', 'localtime')"
        if period_key == "week":
            return "WHERE DATE(r.date, 'localtime') >= DATE('now', '-6 days', 'localtime')"
        return ""  # overall

    @staticmethod
    def get_leaderboard(period: str, limit: int = 10) -> List[sqlite3.Row]:
        """Return top users with their name and score for the given period.

        period: one of 'day', 'week', 'all'
        """
        where_clause = ResultsRepo._period_where_clause(period)
        sql = f"""
            SELECT u.id AS user_id, u.name AS name, SUM(r.is_correct) AS score
            FROM results r
            JOIN users u ON u.id = r.user_id
            {where_clause}
            GROUP BY u.id, u.name
            ORDER BY score DESC, u.id ASC
            LIMIT ?
        """
        with db_connection(True) as conn:
            cur = conn.execute(sql, (limit,))
            return cur.fetchall()

    @staticmethod
    def get_user_rank_and_score(period: str, user_id: int) -> Optional[Tuple[int, int]]:
        """Return (rank, score) for the user in the given period. If user has no score, returns None."""
        where_clause = ResultsRepo._period_where_clause(period)
        leaderboard_sql = f"""
            SELECT r.user_id AS user_id, SUM(r.is_correct) AS score
            FROM results r
            {where_clause}
            GROUP BY r.user_id
        """
        rank_sql = f"""
            WITH agg AS ({leaderboard_sql}), me AS (
                SELECT score FROM agg WHERE user_id = ?
            )
            SELECT 1 + (
                SELECT COUNT(*) FROM agg a
                JOIN me ON 1=1
                WHERE a.score > me.score OR (a.score = me.score AND a.user_id < ?)
            ) AS rank, (
                SELECT score FROM me
            ) AS score
        """
        with db_connection(True) as conn:
            cur = conn.execute(rank_sql, (user_id, user_id))
            row = cur.fetchone()
            if row is None or row[1] is None:
                return None
            return int(row[0]), int(row[1])


class PlacesRepo:
    @staticmethod
    def list_all() -> List[sqlite3.Row]:
        with db_connection(True) as conn:
            cur = conn.execute("SELECT * FROM amaliy_exam_places ORDER BY name ASC")
            return cur.fetchall()

    @staticmethod
    def nearest(latitude: float, longitude: float, limit: int = 1) -> List[Tuple[sqlite3.Row, float]]:
        # Latitude/longitude may not exist; return empty until schema supports it
        return []



def _haversine(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    R = 6371.0
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c


