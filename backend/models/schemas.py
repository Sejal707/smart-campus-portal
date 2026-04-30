from datetime import date, datetime, timezone
from functools import wraps

from bson import ObjectId
from flask import current_app, jsonify
from flask_jwt_extended import get_jwt, get_jwt_identity, jwt_required
from pymongo import ASCENDING, DESCENDING
from werkzeug.security import generate_password_hash


def api_response(success, data=None, message="", status=200):
    return jsonify({"success": success, "data": data, "message": message}), status


def serialize_value(value):
    if isinstance(value, ObjectId):
        return str(value)
    if isinstance(value, (datetime, date)):
        return value.isoformat()
    if isinstance(value, list):
        return [serialize_value(item) for item in value]
    if isinstance(value, dict):
        return {key: serialize_value(item) for key, item in value.items()}
    return value


def serialize_document(document, exclude=None):
    exclude = set(exclude or [])
    return {
        key: serialize_value(value)
        for key, value in document.items()
        if key not in exclude
    }


def serialize_many(documents, exclude=None):
    return [serialize_document(document, exclude=exclude) for document in documents]


def get_mongo():
    return current_app.extensions.get("smartcampus_mongo")


def get_db():
    mongo = get_mongo()
    return getattr(mongo, "db", None) if mongo else None


def db_required():
    db = get_db()
    if db is None:
        return None, api_response(
            False,
            None,
            "Database is not configured. Set MONGO_URI before using the API.",
            500,
        )
    return db, None


def build_user_payload(document):
    base = serialize_document(document, exclude={"password", "face_encoding"})
    return {
        "id": base.get("_id"),
        "student_id": base.get("student_id"),
        "name": base.get("name"),
        "email": base.get("email"),
        "department": base.get("department"),
        "semester": base.get("semester"),
        "face_image_url": base.get("face_image_url"),
        "role": base.get("role"),
    }


def admin_required(fn):
    @wraps(fn)
    @jwt_required()
    def wrapper(*args, **kwargs):
        claims = get_jwt()
        if claims.get("role") != "admin":
            return api_response(False, None, "Admin access required.", 403)
        return fn(*args, **kwargs)

    return wrapper


def student_or_admin_required(param_name="student_id"):
    def decorator(fn):
        @wraps(fn)
        @jwt_required()
        def wrapper(*args, **kwargs):
            claims = get_jwt()
            if claims.get("role") == "admin":
                return fn(*args, **kwargs)

            requested_student_id = kwargs.get(param_name)
            claimed_student_id = claims.get("student_id") or get_jwt_identity()
            if requested_student_id != claimed_student_id:
                return api_response(False, None, "You can only access your own records.", 403)

            return fn(*args, **kwargs)

        return wrapper

    return decorator


def role_required(*roles):
    allowed_roles = set(roles)

    def decorator(fn):
        @wraps(fn)
        @jwt_required()
        def wrapper(*args, **kwargs):
            claims = get_jwt()
            if claims.get("role") not in allowed_roles:
                return api_response(False, None, "You do not have permission for this action.", 403)
            return fn(*args, **kwargs)

        return wrapper

    return decorator


def ensure_indexes(db):
    db.students.create_index([("student_id", ASCENDING)], unique=True)
    db.students.create_index([("email", ASCENDING)], unique=True)
    db.admins.create_index([("email", ASCENDING)], unique=True)
    db.subjects.create_index([("subject_code", ASCENDING)], unique=True)
    db.attendance.create_index([("student_id", ASCENDING), ("date", DESCENDING)])
    db.attendance.create_index([("subject_code", ASCENDING), ("date", DESCENDING)])
    db.marks.create_index([("student_id", ASCENDING), ("subject_code", ASCENDING)], unique=True)
    db.announcements.create_index([("created_at", DESCENDING)])


def ensure_default_admin(db):
    if db.admins.find_one({"email": "admin@campus.edu"}):
        return

    db.admins.insert_one(
        {
            "email": "admin@campus.edu",
            "password": generate_password_hash("Admin@123"),
            "name": "Admin",
            "role": "admin",
            "created_at": datetime.now(timezone.utc),
        }
    )
