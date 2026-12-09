"""
BHOO-MITRA Python Flask Backend Blueprint (Future Phase Migration Reference)
Supports SQLite / MySQL integration, parameterized SQL queries, and server-side AI proxy.
"""
import os
import sqlite3
import uuid
from datetime import datetime
from flask import Flask, jsonify, request
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)
DB_PATH = os.environ.get("BHOOMITRA_DB", "bhoomitra.db")


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"ok": True, "backend": "flask-blueprint"})


@app.route("/api/farmers/register", methods=["POST"])
def register_farmer():
    data = request.get_json(force=True)
    farmer_id = f"FRM-{uuid.uuid4().hex[:8].upper()}"
    pw_hash = generate_password_hash(data["password"])
    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO farmers (id, name, mobile, email, state, district, taluk, village, preferred_language, password_hash)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                farmer_id,
                data["name"],
                data["mobile"],
                data["email"],
                data["state"],
                data["district"],
                data["taluk"],
                data["village"],
                data.get("preferredLanguage", "en"),
                pw_hash,
            ),
        )
    return jsonify({"id": farmer_id}), 201


@app.route("/api/appointments", methods=["POST"])
def create_appointment():
    data = request.get_json(force=True)
    appt_id = f"BM-{datetime.utcnow().year}-{uuid.uuid4().hex[:4].upper()}"
    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO appointments (
              id, farmer_id, farmer_name, mobile, email, state, district, taluk, village,
              survey_number, land_area, soil_sample_type, preferred_date, preferred_time,
              preferred_centre_id, preferred_centre_name, additional_info, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')
            """,
            (
                appt_id,
                data["farmerId"],
                data["farmerName"],
                data["mobile"],
                data["email"],
                data["state"],
                data["district"],
                data["taluk"],
                data["village"],
                data.get("surveyNumber", ""),
                data["landArea"],
                data["soilSampleType"],
                data["preferredDate"],
                data["preferredTime"],
                data.get("preferredCentreId", ""),
                data.get("preferredCentreName", ""),
                data.get("additionalInfo", ""),
            ),
        )
    return jsonify({"id": appt_id, "status": "Pending"}), 201


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
