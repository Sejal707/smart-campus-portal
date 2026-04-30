from datetime import datetime, timezone

from flask import Blueprint, request
from flask_jwt_extended import create_access_token, get_jwt, get_jwt_identity, jwt_required
from werkzeug.security import check_password_hash

from models.schemas import (
    admin_required,
    api_response,
    build_user_payload,
    db_required,
)
from utils.student_service import (
    get_missing_student_fields,
    get_student_request_data,
    normalize_student_payload,
    process_face_registration,
    student_exists,
)


auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


def _build_token_payload(user, role):
    identity = user["email"] if role == "admin" else user["student_id"]
    additional_claims = {
        "role": role,
        "name": user.get("name"),
        "email": user.get("email"),
    }
    if role == "student":
        additional_claims["student_id"] = user.get("student_id")
    return identity, additional_claims


@auth_bp.route("/login", methods=["POST"])
def login():
    db, error = db_required()
    if error:
        return error

    payload = request.get_json(silent=True) or {}
    email = (payload.get("email") or "").strip().lower()
    password = payload.get("password") or ""
    role = (payload.get("role") or "student").strip().lower()

    if not email or not password or role not in {"student", "admin"}:
        return api_response(False, None, "Email, password, and a valid role are required.", 400)

    collection = db.admins if role == "admin" else db.students
    user = collection.find_one({"email": email})

    if not user or not check_password_hash(user.get("password", ""), password):
        return api_response(False, None, "Invalid credentials.", 401)

    identity, additional_claims = _build_token_payload(user, role)
    token = create_access_token(identity=identity, additional_claims=additional_claims)

    return api_response(
        True,
        {"token": token, "user": build_user_payload(user)},
        "Login successful.",
    )


@auth_bp.route("/register", methods=["POST"])
@admin_required
def register_student():
    db, error = db_required()
    if error:
        return error

    payload = get_student_request_data(request)
    missing_fields = get_missing_student_fields(payload)
    if missing_fields:
        return api_response(
            False,
            None,
            f"Missing required fields: {', '.join(missing_fields)}.",
            400,
        )

    student_id = payload["student_id"].strip().upper()
    email = payload["email"].strip().lower()

    if student_exists(db, student_id, email):
        return api_response(False, None, "A student with the same ID or email already exists.", 409)

    student = normalize_student_payload(payload)
    student["face_image_url"] = ""
    student["face_encoding"] = []

    try:
        student.update(process_face_registration(request, student_id, require_face=False))
    except ValueError as exc:
        return api_response(False, None, str(exc), 400)
    except Exception as exc:
        return api_response(False, None, f"Face image processing failed: {exc}", 500)

    db.students.insert_one(student)
    return api_response(True, build_user_payload(student), "Student registered successfully.", 201)


@auth_bp.route("/signup", methods=["POST"])
def signup_student():
    db, error = db_required()
    if error:
        return error

    payload = get_student_request_data(request)
    missing_fields = get_missing_student_fields(payload)
    if missing_fields:
        return api_response(
            False,
            None,
            f"Missing required fields: {', '.join(missing_fields)}.",
            400,
        )

    student_id = payload["student_id"].strip().upper()
    email = payload["email"].strip().lower()

    if student_exists(db, student_id, email):
        return api_response(False, None, "A student with the same ID or email already exists.", 409)

    student = normalize_student_payload(payload)

    try:
        face_registration = process_face_registration(request, student_id, require_face=True)
    except ValueError as exc:
        return api_response(False, None, str(exc), 400)
    except Exception as exc:
        return api_response(False, None, f"Face image processing failed: {exc}", 500)

    student.update(face_registration)
    db.students.insert_one(student)

    identity, additional_claims = _build_token_payload(student, "student")
    token = create_access_token(identity=identity, additional_claims=additional_claims)

    return api_response(
        True,
        {"token": token, "user": build_user_payload(student)},
        "Signup successful. Your face has been registered for attendance verification.",
        201,
    )


@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def current_user():
    db, error = db_required()
    if error:
        return error

    claims = get_jwt()
    identity = get_jwt_identity()
    role = claims.get("role")

    if role == "admin":
        user = db.admins.find_one({"email": identity})
    else:
        user = db.students.find_one({"student_id": claims.get("student_id") or identity})

    if not user:
        return api_response(False, None, "User not found.", 404)

    return api_response(True, build_user_payload(user), "Current user fetched successfully.")
