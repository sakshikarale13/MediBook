"""
MediBook Analytics Service (FastAPI)
Reads the same MySQL database and returns appointment statistics.
The Node.js backend calls GET /analytics/summary and forwards the result to the admin dashboard.
"""
import os
from pathlib import Path

import pymysql
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

app = FastAPI(title="MediBook Analytics", version="1.0.0")


def get_connection():
    return pymysql.connect(
        host=os.getenv("DB_HOST", "localhost"),
        port=int(os.getenv("DB_PORT", "3306")),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD", ""),
        database=os.getenv("DB_NAME", "medibook_db"),
        cursorclass=pymysql.cursors.DictCursor,
    )


@app.get("/health")
def health():
    return {"status": "ok", "service": "medibook-analytics"}


@app.get("/analytics/summary")
def summary():
    try:
        conn = get_connection()
    except pymysql.MySQLError as exc:
        raise HTTPException(status_code=503, detail=f"Database unavailable: {exc}")

    try:
        with conn.cursor() as cur:
            cur.execute("SELECT status, COUNT(*) AS total FROM appointments GROUP BY status")
            by_status = {row["status"]: row["total"] for row in cur.fetchall()}

            cur.execute(
                """
                SELECT d.id AS doctor_id, d.name AS doctor_name, s.name AS specialization,
                       COUNT(a.id) AS total
                FROM doctors d
                JOIN specializations s ON s.id = d.specialization_id
                LEFT JOIN appointments a ON a.doctor_id = d.id
                GROUP BY d.id, d.name, s.name
                ORDER BY total DESC, d.name
                """
            )
            doctor_wise = cur.fetchall()
    finally:
        conn.close()

    return {
        "total_appointments": sum(by_status.values()),
        "confirmed": by_status.get("confirmed", 0),
        "cancelled": by_status.get("cancelled", 0),
        "pending": by_status.get("pending", 0),
        "completed": by_status.get("completed", 0),
        "doctor_wise": doctor_wise,
    }
