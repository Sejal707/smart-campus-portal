from io import BytesIO
import logging

import face_recognition
import requests


logger = logging.getLogger(__name__)


def encode_face_from_url(s3_url):
    try:
        response = requests.get(s3_url, timeout=30)
        response.raise_for_status()
        image = face_recognition.load_image_file(BytesIO(response.content))
        encodings = face_recognition.face_encodings(image)
        return encodings[0].tolist() if encodings else None
    except Exception as exc:
        logger.warning("Unable to encode face from URL: %s", exc)
        return None
