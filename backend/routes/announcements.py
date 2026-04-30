from datetime import datetime, timezone

from bson import ObjectId
from flask import Blueprint, request
from flask_jwt_extended import jwt_required

from models.schemas import admin_required, api_response, db_required, serialize_many


announcements_bp = Blueprint("announcements", __name__, url_prefix="/api/announcements")


@announcements_bp.route("", methods=["POST"])
@admin_required
def post_announcement():
    db, error = db_required()
    if error:
        return error

    payload = request.get_json(silent=True) or {}
    title = (payload.get("title") or "").strip()
    message = (payload.get("message") or "").strip()

    if not title or not message:
        return api_response(False, None, "Title and message are required.", 400)

    announcement = {
        "title": title,
        "message": message,
        "posted_by": "Admin",
        "created_at": datetime.now(timezone.utc),
    }
    db.announcements.insert_one(announcement)

    return api_response(True, announcement, "Announcement posted successfully.", 201)


@announcements_bp.route("", methods=["GET"])
@jwt_required()
def get_announcements():
    db, error = db_required()
    if error:
        return error

    announcements = list(db.announcements.find().sort("created_at", -1).limit(10))
    return api_response(True, serialize_many(announcements), "Announcements fetched successfully.")


@announcements_bp.route("/<announcement_id>", methods=["DELETE"])
@admin_required
def delete_announcement(announcement_id):
    db, error = db_required()
    if error:
        return error

    try:
        object_id = ObjectId(announcement_id)
    except Exception:
        return api_response(False, None, "Invalid announcement ID.", 400)

    result = db.announcements.delete_one({"_id": object_id})
    if result.deleted_count == 0:
        return api_response(False, None, "Announcement not found.", 404)

    return api_response(True, None, "Announcement deleted successfully.")
