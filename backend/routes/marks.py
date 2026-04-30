from datetime import datetime, timezone

from flask import Blueprint, request

from models.schemas import (
    admin_required,
    api_response,
    db_required,
    serialize_many,
    student_or_admin_required,
)


marks_bp = Blueprint("marks", __name__, url_prefix="/api/marks")


def _parse_score(value, field_name, maximum):
    score = int(value)
    if score < 0 or score > maximum:
        raise ValueError(f"{field_name} must be between 0 and {maximum}.")
    return score


@marks_bp.route("", methods=["POST"])
@admin_required
def add_marks():
    db, error = db_required()
    if error:
        return error

    payload = request.get_json(silent=True) or {}
    required_fields = ["student_id", "subject_code", "internal_1", "internal_2", "assignment"]
    missing_fields = [field for field in required_fields if payload.get(field) in [None, ""]]
    if missing_fields:
        return api_response(False, None, f"Missing required fields: {', '.join(missing_fields)}.", 400)

    student_id = payload["student_id"].strip().upper()
    subject_code = payload["subject_code"].strip().upper()
    student = db.students.find_one({"student_id": student_id})
    subject = db.subjects.find_one({"subject_code": subject_code})

    if not student:
        return api_response(False, None, "Student not found.", 404)
    if not subject:
        return api_response(False, None, "Subject not found.", 404)

    try:
        internal_1 = _parse_score(payload["internal_1"], "Internal 1", 50)
        internal_2 = _parse_score(payload["internal_2"], "Internal 2", 50)
        assignment = _parse_score(payload["assignment"], "Assignment", 10)
    except ValueError as exc:
        return api_response(False, None, str(exc), 400)

    marks_record = {
        "student_id": student_id,
        "student_name": student.get("name"),
        "subject_code": subject_code,
        "subject_name": subject.get("subject_name"),
        "internal_1": internal_1,
        "internal_2": internal_2,
        "assignment": assignment,
        "total": internal_1 + internal_2 + assignment,
        "updated_at": datetime.now(timezone.utc),
    }

    db.marks.update_one(
        {"student_id": student_id, "subject_code": subject_code},
        {"$set": marks_record, "$setOnInsert": {"created_at": datetime.now(timezone.utc)}},
        upsert=True,
    )

    return api_response(True, marks_record, "Marks saved successfully.", 201)


@marks_bp.route("/all", methods=["GET"])
@admin_required
def get_all_marks():
    db, error = db_required()
    if error:
        return error

    records = list(db.marks.find().sort([("student_name", 1), ("subject_code", 1)]))
    return api_response(True, serialize_many(records), "All marks fetched successfully.")


@marks_bp.route("/<student_id>", methods=["GET"])
@student_or_admin_required("student_id")
def get_student_marks(student_id):
    db, error = db_required()
    if error:
        return error

    records = list(db.marks.find({"student_id": student_id}).sort("subject_code", 1))
    return api_response(True, serialize_many(records), "Student marks fetched successfully.")
