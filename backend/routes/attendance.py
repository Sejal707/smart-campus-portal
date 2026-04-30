from datetime import datetime, timezone

from flask import Blueprint, request
from flask_jwt_extended import get_jwt

from face_module.face_verifier import verify_face
from models.schemas import (
    admin_required,
    api_response,
    db_required,
    role_required,
    serialize_many,
    student_or_admin_required,
)
from utils.location_helper import location_verification


attendance_bp = Blueprint("attendance", __name__, url_prefix="/api/attendance")


@attendance_bp.route("/mark-face", methods=["POST"])
@role_required("student")
def mark_face_attendance():
    db, error = db_required()
    if error:
        return error

    claims = get_jwt()
    student_id = claims.get("student_id")
    payload = request.get_json(silent=True) or {}
    base64_image = payload.get("base64_image")
    subject_code = (payload.get("subject_code") or "").strip().upper()
    latitude = payload.get("latitude")
    longitude = payload.get("longitude")
    accuracy_meters = payload.get("accuracy_meters")

    if not base64_image or not subject_code or latitude in [None, ""] or longitude in [None, ""]:
        return api_response(
            False,
            None,
            "base64_image, subject_code, latitude, and longitude are required.",
            400,
        )

    student = db.students.find_one({"student_id": student_id})
    subject = db.subjects.find_one({"subject_code": subject_code})

    if not student:
        return api_response(False, None, "Student not found.", 404)
    if not subject:
        return api_response(False, None, "Subject not found.", 404)

    today = datetime.now(timezone.utc).date().isoformat()
    duplicate = db.attendance.find_one(
        {
            "student_id": student_id,
            "subject_code": subject_code,
            "date": today,
        }
    )
    if duplicate:
        return api_response(False, None, "Attendance has already been marked for today.", 409)

    subject_latitude = subject.get("latitude")
    subject_longitude = subject.get("longitude")
    allowed_radius_meters = subject.get("allowed_radius_meters")
    if subject_latitude is None or subject_longitude is None or allowed_radius_meters is None:
        return api_response(
            False,
            None,
            "Attendance location is not configured for this subject yet. Contact your admin.",
            400,
        )

    try:
        latitude = float(latitude)
        longitude = float(longitude)
        accuracy_meters = float(accuracy_meters) if accuracy_meters not in [None, ""] else None
    except ValueError:
        return api_response(False, None, "Invalid location coordinates were provided.", 400)

    location_result = location_verification(
        latitude,
        longitude,
        float(subject_latitude),
        float(subject_longitude),
        float(allowed_radius_meters),
    )
    if not location_result["within_radius"]:
        return api_response(
            False,
            {
                "distance_meters": location_result["distance_meters"],
                "allowed_radius_meters": allowed_radius_meters,
                "location_name": subject.get("location_name"),
            },
            "You are outside the allowed classroom attendance zone.",
            403,
        )

    is_match = verify_face(base64_image, student_id, db)
    if not is_match:
        return api_response(False, None, "Face verification failed.", 401)

    record = {
        "student_id": student_id,
        "student_name": student.get("name"),
        "subject_code": subject_code,
        "subject_name": subject.get("subject_name"),
        "date": today,
        "status": "Present",
        "marked_by": "Face Recognition",
        "location_name": subject.get("location_name"),
        "location": {
            "latitude": latitude,
            "longitude": longitude,
            "accuracy_meters": accuracy_meters,
            "distance_meters": location_result["distance_meters"],
            "allowed_radius_meters": allowed_radius_meters,
            "verified": True,
        },
        "created_at": datetime.now(timezone.utc),
    }
    db.attendance.insert_one(record)

    return api_response(True, record, "Attendance marked successfully.", 201)


@attendance_bp.route("/summary/<student_id>", methods=["GET"])
@student_or_admin_required("student_id")
def attendance_summary(student_id):
    db, error = db_required()
    if error:
        return error

    subjects = list(db.subjects.find().sort("subject_code", 1))
    attendance_records = list(db.attendance.find({"student_id": student_id}))
    records_by_subject = {}
    for record in attendance_records:
        records_by_subject.setdefault(record["subject_code"], []).append(record)

    summary = []
    for subject in subjects:
        subject_records = records_by_subject.get(subject["subject_code"], [])
        total_classes = len(subject_records)
        present_count = sum(1 for record in subject_records if record.get("status") == "Present")
        percentage = round((present_count / total_classes) * 100, 2) if total_classes else 0
        summary.append(
            {
                "subject_code": subject["subject_code"],
                "subject_name": subject["subject_name"],
                "faculty": subject.get("faculty"),
                "total_classes": total_classes,
                "present": present_count,
                "percentage": percentage,
            }
        )

    return api_response(True, summary, "Attendance summary fetched successfully.")


@attendance_bp.route("/all", methods=["GET"])
@admin_required
def all_attendance_records():
    db, error = db_required()
    if error:
        return error

    records = list(db.attendance.find().sort("created_at", -1))
    return api_response(True, serialize_many(records), "Attendance records fetched successfully.")


@attendance_bp.route("/<student_id>", methods=["GET"])
@student_or_admin_required("student_id")
def student_attendance(student_id):
    db, error = db_required()
    if error:
        return error

    records = list(db.attendance.find({"student_id": student_id}).sort("created_at", -1))
    return api_response(True, serialize_many(records), "Attendance records fetched successfully.")
