import base64
from io import BytesIO

import face_recognition
import numpy as np
from PIL import Image


def _clean_base64_image(base64_image):
    if not base64_image:
        return None
    if "," in base64_image:
        return base64_image.split(",", 1)[1]
    return base64_image


def verify_face(base64_image, student_id, db):
    student = db.students.find_one({"student_id": student_id})
    if not student or not student.get("face_encoding"):
        return False

    cleaned_image = _clean_base64_image(base64_image)
    if not cleaned_image:
        return False

    try:
        decoded = base64.b64decode(cleaned_image)
        image = Image.open(BytesIO(decoded)).convert("RGB")
        image_array = np.array(image)
        live_encodings = face_recognition.face_encodings(image_array)
        if not live_encodings:
            return False

        stored_encoding = np.array(student["face_encoding"], dtype=np.float64)
        return bool(
            face_recognition.compare_faces(
                [stored_encoding], live_encodings[0], tolerance=0.5
            )[0]
        )
    except Exception:
        return False
