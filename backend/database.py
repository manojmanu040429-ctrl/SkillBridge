# SkillBridge – Database Helper
# SQLite database operations for the Student Skill Gap Analyzer

import json
import os
import sqlite3
from datetime import datetime, timezone

DB_PATH = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "database", "skillbridge.db")
)


def _utc_now():
    """Return current UTC timestamp in ISO-8601 format."""
    return datetime.now(timezone.utc).isoformat()


class Database:
    """Handles all SQLite database operations for SkillBridge."""

    def _connect(self):
        """Create and return a SQLite connection with dict-like row access."""
        os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON")
        return conn

    def init_db(self):
        """Create tables if they do not already exist."""
        conn = self._connect()
        cursor = conn.cursor()

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS profiles (
                id               INTEGER PRIMARY KEY AUTOINCREMENT,
                name             TEXT    NOT NULL,
                college          TEXT    NOT NULL,
                major            TEXT    NOT NULL,
                year             TEXT    NOT NULL,
                note             TEXT    DEFAULT '',
                selected_role_id TEXT    DEFAULT 'frontend',
                created_at       TEXT    NOT NULL,
                updated_at       TEXT    NOT NULL
            )
            """
        )

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS assessments (
                id              INTEGER PRIMARY KEY AUTOINCREMENT,
                profile_id      INTEGER NOT NULL,
                role_id         TEXT    NOT NULL,
                ratings         TEXT    NOT NULL,
                roadmap_checked TEXT    DEFAULT '{}',
                created_at      TEXT    NOT NULL,
                updated_at      TEXT    NOT NULL,
                UNIQUE(profile_id, role_id),
                FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
            )
            """
        )

        conn.commit()
        conn.close()

    # ─── Profile Operations ─────────────────────────────────────

    def save_profile(self, data):
        """Insert a new student profile or update an existing one by ID."""
        conn = self._connect()
        cursor = conn.cursor()
        now = _utc_now()
        profile_id = data.get("id")

        if profile_id:
            cursor.execute("SELECT id FROM profiles WHERE id = ?", (profile_id,))
            existing = cursor.fetchone()
            if existing:
                cursor.execute(
                    """
                    UPDATE profiles
                    SET name = ?, college = ?, major = ?, year = ?,
                        note = ?, selected_role_id = ?, updated_at = ?
                    WHERE id = ?
                    """,
                    (
                        data["name"],
                        data["college"],
                        data["major"],
                        data["year"],
                        data.get("note", ""),
                        data.get("selected_role_id", "frontend"),
                        now,
                        profile_id,
                    ),
                )
                conn.commit()
                conn.close()
                return profile_id

        cursor.execute(
            """
            INSERT INTO profiles (name, college, major, year, note, selected_role_id, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                data["name"],
                data["college"],
                data["major"],
                data["year"],
                data.get("note", ""),
                data.get("selected_role_id", "frontend"),
                now,
                now,
            ),
        )

        new_id = cursor.lastrowid
        conn.commit()
        conn.close()
        return new_id

    def get_profile(self, profile_id):
        """Retrieve a single student profile by ID."""
        conn = self._connect()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM profiles WHERE id = ?", (profile_id,))
        row = cursor.fetchone()
        conn.close()
        return dict(row) if row else None

    # ─── Assessment & Roadmap Operations ────────────────────────

    def save_assessment(self, data):
        """Save or update a student's skill assessment for a career role."""
        conn = self._connect()
        cursor = conn.cursor()
        now = _utc_now()

        ratings_json = (
            json.dumps(data["ratings"])
            if isinstance(data["ratings"], dict)
            else data["ratings"]
        )
        roadmap_json = (
            json.dumps(data.get("roadmap_checked", {}))
            if isinstance(data.get("roadmap_checked", {}), dict)
            else data.get("roadmap_checked", "{}")
        )

        cursor.execute(
            """
            INSERT INTO assessments (profile_id, role_id, ratings, roadmap_checked, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT(profile_id, role_id) DO UPDATE SET
    ratings = excluded.ratings,
    roadmap_checked = excluded.roadmap_checked,
    updated_at = excluded.updated_at
            """,
            (
                data["profile_id"],
                data["role_id"],
                ratings_json,
                roadmap_json,
                now,
                now,
            ),
        )

        cursor.execute(
            "SELECT id FROM assessments WHERE profile_id = ? AND role_id = ?",
            (data["profile_id"], data["role_id"]),
        )
        assessment_id = cursor.fetchone()["id"]

        cursor.execute(
            "UPDATE profiles SET selected_role_id = ?, updated_at = ? WHERE id = ?",
            (data["role_id"], now, data["profile_id"]),
        )

        conn.commit()
        conn.close()
        return assessment_id

    def save_roadmap_progress(self, profile_id, role_id, roadmap_checked):
        """Save roadmap checklist state for a student profile and role."""
        conn = self._connect()
        cursor = conn.cursor()
        now = _utc_now()
        roadmap_json = (
            json.dumps(roadmap_checked)
            if isinstance(roadmap_checked, dict)
            else roadmap_checked
        )

        cursor.execute(
            """
            UPDATE assessments
            SET roadmap_checked = ?, updated_at = ?
            WHERE profile_id = ? AND role_id = ?
            """,
            (roadmap_json, now, profile_id, role_id),
        )
        updated = cursor.rowcount
        conn.commit()
        conn.close()
        return updated > 0

    def get_assessments(self, profile_id):
        """Retrieve all assessments for a given student profile."""
        conn = self._connect()
        cursor = conn.cursor()
        cursor.execute(
            "SELECT * FROM assessments WHERE profile_id = ? ORDER BY updated_at DESC",
            (profile_id,),
        )
        rows = cursor.fetchall()
        conn.close()

        results = []
        for row in rows:
            item = dict(row)
            item["ratings"] = json.loads(item["ratings"])
            item["roadmap_checked"] = json.loads(item["roadmap_checked"] or "{}")
            results.append(item)
        return results

    def get_assessment_for_role(self, profile_id, role_id):
        """Return the saved assessment for a specific student profile and role."""
        conn = self._connect()
        cursor = conn.cursor()
        cursor.execute(
            "SELECT * FROM assessments WHERE profile_id = ? AND role_id = ?",
            (profile_id, role_id),
        )
        row = cursor.fetchone()
        conn.close()

        if not row:
            return None

        item = dict(row)
        item["ratings"] = json.loads(item["ratings"])
        item["roadmap_checked"] = json.loads(item["roadmap_checked"] or "{}")
        return item
