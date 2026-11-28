
from flask import (
    Flask,
    request,
    jsonify,
    send_from_directory,
    send_file
)

from flask_cors import CORS
from werkzeug.utils import secure_filename

import os
import uuid
import asyncio
import io
import sqlite3
import edge_tts


app = Flask(__name__)
CORS(app)


# =====================================
# CONFIGURATION
# =====================================

UPLOAD_FOLDER = os.path.join(app.root_path, "uploads")
DATABASE = os.path.join(app.root_path, "nagrikvoice.db")

ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "webp"}

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024

ALLOWED_STATUSES = [
    "Pending",
    "Under Review",
    "Assigned",
    "In Progress",
    "Resolved"
]


# =====================================
# DATABASE CONNECTION
# =====================================

def get_db_connection():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection


# =====================================
# INITIALIZE DATABASE
# =====================================

def initialize_database():

    connection = get_db_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS complaints (

            id INTEGER PRIMARY KEY AUTOINCREMENT,
            reference_id TEXT UNIQUE,
            complaint TEXT NOT NULL,
            language TEXT,
            category TEXT,
            priority TEXT,
            status TEXT DEFAULT 'Pending',
            image_url TEXT,
            address TEXT,
            latitude TEXT,
            longitude TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

        )
    """)

    connection.commit()
    connection.close()

    print("NagrikVoice database initialized successfully!")


initialize_database()


# =====================================
# HELPER FUNCTIONS
# =====================================

def allowed_file(filename):

    return (
        "." in filename
        and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS
    )


def complaint_to_dict(row):

    return {
        "id": row["id"],
        "reference_id": row["reference_id"],
        "complaint": row["complaint"],
        "language": row["language"],
        "category": row["category"],
        "priority": row["priority"],
        "status": row["status"],
        "image_url": row["image_url"],
        "address": row["address"],
        "latitude": row["latitude"],
        "longitude": row["longitude"],
        "created_at": row["created_at"]
    }


# =====================================
# HOME
# =====================================

@app.route("/")
def home():

    return jsonify({
        "status": "success",
        "message": "NagrikVoice AI Backend is running successfully!"
    })


# =====================================
# SUBMIT COMPLAINT
# =====================================

@app.route("/api/complaints", methods=["POST"])
def submit_complaint():

    if request.is_json:

        data = request.get_json() or {}

        complaint_text = data.get("complaint", "").strip()
        language = data.get("language", "English")
        category = data.get("category", "General Civic Issue")
        priority = data.get("priority", "LOW")

        photo = None

        address = data.get("address", "")
        latitude = data.get("latitude")
        longitude = data.get("longitude")

    else:

        complaint_text = request.form.get("complaint", "").strip()
        language = request.form.get("language", "English")
        category = request.form.get(
            "category",
            "General Civic Issue"
        )
        priority = request.form.get("priority", "LOW")

        photo = request.files.get("photo")

        address = request.form.get("address", "")
        latitude = request.form.get("latitude")
        longitude = request.form.get("longitude")

    if not complaint_text:

        return jsonify({
            "status": "error",
            "message": "Please enter a complaint."
        }), 400

    image_url = None

    # SAVE PHOTO

    if photo and photo.filename:

        if not allowed_file(photo.filename):

            return jsonify({
                "status": "error",
                "message": "Only PNG, JPG, JPEG and WEBP images are allowed."
            }), 400

        original_name = secure_filename(photo.filename)

        extension = original_name.rsplit(".", 1)[1].lower()

        unique_name = f"{uuid.uuid4().hex}.{extension}"

        photo_path = os.path.join(
            app.config["UPLOAD_FOLDER"],
            unique_name
        )

        photo.save(photo_path)

        image_url = f"/uploads/{unique_name}"

    # SAVE TO SQLITE DATABASE

    connection = get_db_connection()

    try:

        cursor = connection.execute("""
            INSERT INTO complaints (
                complaint,
                language,
                category,
                priority,
                status,
                image_url,
                address,
                latitude,
                longitude
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            complaint_text,
            language,
            category,
            priority,
            "Pending",
            image_url,
            address,
            latitude,
            longitude
        ))

        complaint_id = cursor.lastrowid

        reference_id = f"NV-{complaint_id:04d}"

        connection.execute("""
            UPDATE complaints
            SET reference_id = ?
            WHERE id = ?
        """, (
            reference_id,
            complaint_id
        ))

        connection.commit()

        row = connection.execute(
            "SELECT * FROM complaints WHERE id = ?",
            (complaint_id,)
        ).fetchone()

        return jsonify({
            "status": "success",
            "message": "Complaint submitted successfully!",
            "data": complaint_to_dict(row),
            "reference_id": reference_id
        }), 201

    except Exception as error:

        connection.rollback()

        print("Complaint submission error:", error)

        return jsonify({
            "status": "error",
            "message": "Unable to save complaint."
        }), 500

    finally:

        connection.close()


# =====================================
# GET ALL COMPLAINTS
# DASHBOARD
# =====================================

@app.route("/api/complaints", methods=["GET"])
def get_complaints():

    connection = get_db_connection()

    try:

        rows = connection.execute("""
            SELECT *
            FROM complaints
            ORDER BY id DESC
        """).fetchall()

        complaint_list = [
            complaint_to_dict(row)
            for row in rows
        ]

        return jsonify({
            "status": "success",
            "total": len(complaint_list),
            "data": complaint_list
        }), 200

    finally:

        connection.close()


# =====================================
# TRACK COMPLAINT BY REFERENCE ID
# =====================================

@app.route("/api/complaints/<reference_id>", methods=["GET"])
def track_complaint(reference_id):

    search_id = reference_id.strip().upper()

    connection = get_db_connection()

    try:

        row = connection.execute("""
            SELECT *
            FROM complaints
            WHERE reference_id = ?
        """, (search_id,)).fetchone()

        if row:

            return jsonify({
                "status": "success",
                "message": "Complaint found successfully!",
                "data": complaint_to_dict(row)
            }), 200

        return jsonify({
            "status": "error",
            "message": "No complaint found with this Reference ID."
        }), 404

    finally:

        connection.close()


# =====================================
# ADMIN - UPDATE COMPLAINT STATUS
# =====================================

@app.route(
    "/api/complaints/<reference_id>/status",
    methods=["PUT"]
)
def update_complaint_status(reference_id):

    data = request.get_json() or {}

    new_status = data.get("status", "").strip()

    if new_status not in ALLOWED_STATUSES:

        return jsonify({
            "status": "error",
            "message": "Invalid complaint status."
        }), 400

    search_id = reference_id.strip().upper()

    connection = get_db_connection()

    try:

        cursor = connection.execute("""
            UPDATE complaints
            SET status = ?
            WHERE reference_id = ?
        """, (
            new_status,
            search_id
        ))

        connection.commit()

        if cursor.rowcount == 0:

            return jsonify({
                "status": "error",
                "message": "Complaint not found."
            }), 404

        row = connection.execute("""
            SELECT *
            FROM complaints
            WHERE reference_id = ?
        """, (search_id,)).fetchone()

        return jsonify({
            "status": "success",
            "message": "Complaint status updated successfully!",
            "data": complaint_to_dict(row)
        }), 200

    finally:

        connection.close()


# =====================================
# ADMIN - DELETE COMPLAINT
# =====================================

@app.route(
    "/api/complaints/<reference_id>",
    methods=["DELETE"]
)
def delete_complaint(reference_id):

    search_id = reference_id.strip().upper()

    connection = get_db_connection()

    try:

        row = connection.execute("""
            SELECT *
            FROM complaints
            WHERE reference_id = ?
        """, (search_id,)).fetchone()

        if not row:

            return jsonify({
                "status": "error",
                "message": "Complaint not found."
            }), 404

        # Delete uploaded photo if available

        image_url = row["image_url"]

        if image_url and image_url.startswith("/uploads/"):

            filename = os.path.basename(image_url)

            photo_path = os.path.join(
                UPLOAD_FOLDER,
                filename
            )

            if os.path.isfile(photo_path):
                os.remove(photo_path)

        # Delete complaint from database

        connection.execute("""
            DELETE FROM complaints
            WHERE reference_id = ?
        """, (search_id,))

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Complaint deleted successfully!"
        }), 200

    except Exception as error:

        connection.rollback()

        print("Complaint deletion error:", error)

        return jsonify({
            "status": "error",
            "message": "Unable to delete complaint."
        }), 500

    finally:

        connection.close()


# =====================================
# TEXT TO SPEECH
# TELUGU, HINDI AND ENGLISH
# =====================================

@app.route("/api/speech", methods=["POST"])
def generate_speech():

    try:

        data = request.get_json(silent=True) or {}

        text = data.get("text", "").strip()

        language = data.get("language", "te-IN")

        if not text:

            return jsonify({
                "status": "error",
                "message": "Text is required."
            }), 400

        if len(text) > 2000:

            return jsonify({
                "status": "error",
                "message": "Text is too long."
            }), 400

        voices = {
            "te-IN": "te-IN-ShrutiNeural",
            "hi-IN": "hi-IN-SwaraNeural",
            "en-IN": "en-IN-NeerjaNeural"
        }

        voice = voices.get(language)

        if not voice:

            return jsonify({
                "status": "error",
                "message": "Unsupported language."
            }), 400

        async def create_audio():

            communicate = edge_tts.Communicate(
                text,
                voice
            )

            audio_buffer = io.BytesIO()

            async for chunk in communicate.stream():

                if chunk["type"] == "audio":
                    audio_buffer.write(chunk["data"])

            return audio_buffer.getvalue()

        audio_data = asyncio.run(create_audio())

        if not audio_data:

            return jsonify({
                "status": "error",
                "message": "Unable to generate speech."
            }), 500

        return send_file(
            io.BytesIO(audio_data),
            mimetype="audio/mpeg",
            download_name="speech.mp3"
        )

    except Exception as error:

        print("Speech generation error:", error)

        return jsonify({
            "status": "error",
            "message": "Speech generation failed."
        }), 500


# =====================================
# SERVE UPLOADED PHOTOS
# =====================================

@app.route("/uploads/<filename>")
def uploaded_file(filename):

    return send_from_directory(
        app.config["UPLOAD_FOLDER"],
        filename
    )


# =====================================
# HANDLE LARGE PHOTOS
# =====================================

@app.errorhandler(413)
def file_too_large(error):

    return jsonify({
        "status": "error",
        "message": "Photo size must be 5 MB or less."
    }), 413


# =====================================
# RUN SERVER
# =====================================

if __name__ == "__main__":

    app.run(
        debug=True,
        port=5000
    )
