from flask import Blueprint, request

from models.schemas import (
    admin_required,
    api_response,
    build_user_payload,
    db_required,
    serialize_document,
    serialize_many,
    student_or_admin_required,
)
from utils.student_service import (
    get_missing_student_fields,
    get_student_request_data,
    normalize_student_payload,
    process_face_registration,
    student_exists,
)
from utils.s3_helper import generate_presigned_face_url


students_bp = Blueprint("students", __name__, url_prefix="/api/students")


def _serialize_student_for_view(student):
    payload = serialize_document(student, exclude={"password", "face_encoding"})

    if student.get("face_image_url"):
        try:
            payload["face_image_view_url"] = generate_presigned_face_url(student["student_id"])
        except Exception:
            payload["face_image_view_url"] = ""

    return payload


@students_bp.route("", methods=["GET"])
@admin_required
def get_students():
    db, error = db_required()
    if error:
        return error

    students = list(db.students.find().sort("created_at", -1))
    return api_response(
        True,
        serialize_many(students, exclude={"password", "face_encoding"}),
        "Students fetched successfully.",
    )


@students_bp.route("", methods=["POST"])
@admin_required
def create_student():
    db, error = db_required()
    if error:
        return error

    data = get_student_request_data(request)
    missing_fields = get_missing_student_fields(data)
    if missing_fields:
        return api_response(
            False,
            None,
            f"Missing required fields: {', '.join(missing_fields)}.",
            400,
        )

    student_id = data.get("student_id", "").strip().upper()
    email = data.get("email", "").strip().lower()

    if student_exists(db, student_id, email):
        return api_response(False, None, "A student with the same ID or email already exists.", 409)

    student = normalize_student_payload(data)
    student["face_image_url"] = ""
    student["face_encoding"] = []

    try:
        student.update(process_face_registration(request, student_id, require_face=False))
    except ValueError as exc:
        return api_response(False, None, str(exc), 400)
    except Exception as exc:
        return api_response(False, None, f"Face image processing failed: {exc}", 500)

    db.students.insert_one(student)
    return api_response(True, build_user_payload(student), "Student created successfully.", 201)


@students_bp.route("/<student_id>", methods=["GET"])
@student_or_admin_required("student_id")
def get_student(student_id):
    db, error = db_required()
    if error:
        return error

    student = db.students.find_one({"student_id": student_id})
    if not student:
        return api_response(False, None, "Student not found.", 404)

    return api_response(
        True,
        _serialize_student_for_view(student),
        "Student fetched successfully.",
    )


@students_bp.route("/<student_id>", methods=["PUT"])
@admin_required
def update_student(student_id):
    db, error = db_required()
    if error:
        return error

    existing = db.students.find_one({"student_id": student_id})
    if not existing:
        return api_response(False, None, "Student not found.", 404)

    data = get_student_request_data(request)
    updates = normalize_student_payload(data, existing_student=existing)

    if "email" in updates:
        if student_exists(db, student_id, updates["email"], exclude_student_id=student_id):
            return api_response(False, None, "Another student already uses this email.", 409)

    try:
        updates.update(process_face_registration(request, student_id, require_face=False))
    except ValueError as exc:
        return api_response(False, None, str(exc), 400)
    except Exception as exc:
        return api_response(False, None, f"Face image processing failed: {exc}", 500)

    if not updates:
        return api_response(False, None, "No valid fields were provided for update.", 400)

    db.students.update_one({"student_id": student_id}, {"$set": updates})
    student = db.students.find_one({"student_id": student_id})
    return api_response(True, build_user_payload(student), "Student updated successfully.")


@students_bp.route("/<student_id>", methods=["DELETE"])
@admin_required
def delete_student(student_id):
    db, error = db_required()
    if error:
        return error

    result = db.students.delete_one({"student_id": student_id})
    if result.deleted_count == 0:
        return api_response(False, None, "Student not found.", 404)

    db.attendance.delete_many({"student_id": student_id})
    db.marks.delete_many({"student_id": student_id})
    return api_response(True, None, "Student deleted successfully.")
