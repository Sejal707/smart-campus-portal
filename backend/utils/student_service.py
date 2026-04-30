import base64
from datetime import datetime, timezone

from werkzeug.security import generate_password_hash

from face_module.face_encoder import encode_face_from_url
from utils.s3_helper import generate_presigned_face_url, upload_face_image


REQUIRED_STUDENT_FIELDS = ["student_id", "name", "email", "password", "department", "semester"]


def get_student_request_data(req):
    if req.form:
        return req.form
    return req.get_json(silent=True) or {}


def get_missing_student_fields(data):
    return [field for field in REQUIRED_STUDENT_FIELDS if not data.get(field)]


def normalize_student_payload(data, existing_student=None):
    payload = {}

    if data.get("name"):
        payload["name"] = data.get("name").strip()

    if data.get("department"):
        payload["department"] = data.get("department").strip().upper()

    if data.get("email"):
        payload["email"] = data.get("email").strip().lower()

    if data.get("semester") not in [None, ""]:
        payload["semester"] = int(data.get("semester"))

    if data.get("password"):
        payload["password"] = generate_password_hash(data.get("password"))

    if existing_student:
        payload["updated_at"] = datetime.now(timezone.utc)
    else:
        payload.update(
            {
                "student_id": data.get("student_id", "").strip().upper(),
                "role": "student",
                "created_at": datetime.now(timezone.utc),
            }
        )

    return payload


def student_exists(db, student_id, email, exclude_student_id=None):
    filters = [{"student_id": student_id}, {"email": email}]
    query = {"$or": filters}
    if exclude_student_id:
        query["student_id"] = {"$ne": exclude_student_id}
    return db.students.find_one(query)


def _decode_base64_image(base64_image):
    cleaned_image = base64_image.split(",", 1)[1] if "," in base64_image else base64_image
    return base64.b64decode(cleaned_image)


def process_face_registration(req, student_id, require_face=False):
    data = get_student_request_data(req)
    face_file = req.files.get("face_image")
    file_bytes = None

    if face_file and face_file.filename:
        file_bytes = face_file.read()
    elif data.get("face_image_base64"):
        try:
            file_bytes = _decode_base64_image(data.get("face_image_base64"))
        except Exception as exc:
            raise ValueError("Unable to decode the captured face image.") from exc

    if file_bytes is None:
        if require_face:
            raise ValueError("Face registration is required to create your account.")
        return {}

    face_image_url = upload_face_image(file_bytes, student_id)
    presigned_url = generate_presigned_face_url(student_id)
    encoding = encode_face_from_url(presigned_url)

    if encoding is None:
        raise ValueError("No face was detected in the submitted image.")

    return {"face_image_url": face_image_url, "face_encoding": encoding}
