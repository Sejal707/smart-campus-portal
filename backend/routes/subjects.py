from datetime import datetime, timezone

from flask import Blueprint, request
from flask_jwt_extended import jwt_required
import requests

from models.schemas import admin_required, api_response, db_required, serialize_many


subjects_bp = Blueprint("subjects", __name__, url_prefix="/api/subjects")


def _parse_subject_payload(payload):
    return {
        "subject_code": payload["subject_code"].strip().upper(),
        "subject_name": payload["subject_name"].strip(),
        "faculty": payload["faculty"].strip(),
        "location_name": payload["location_name"].strip(),
        "latitude": float(payload["latitude"]),
        "longitude": float(payload["longitude"]),
        "allowed_radius_meters": int(payload.get("allowed_radius_meters", 75)),
    }


def _required_subject_fields():
    return [
        "subject_code",
        "subject_name",
        "faculty",
        "location_name",
        "latitude",
        "longitude",
    ]


def _search_locations(query):
    response = requests.get(
        "https://nominatim.openstreetmap.org/search",
        params={
            "q": query,
            "format": "jsonv2",
            "limit": 5,
            "addressdetails": 1,
        },
        headers={
            "User-Agent": "SmartCampusPortal/1.0 (location-search)"
        },
        timeout=15,
    )
    response.raise_for_status()
    results = response.json()

    return [
        {
            "display_name": item.get("display_name"),
            "latitude": float(item.get("lat")),
            "longitude": float(item.get("lon")),
        }
        for item in results
        if item.get("display_name") and item.get("lat") and item.get("lon")
    ]


def _reverse_geocode(latitude, longitude):
    response = requests.get(
        "https://nominatim.openstreetmap.org/reverse",
        params={
            "lat": latitude,
            "lon": longitude,
            "format": "jsonv2",
        },
        headers={
            "User-Agent": "SmartCampusPortal/1.0 (reverse-geocode)"
        },
        timeout=15,
    )
    response.raise_for_status()
    result = response.json()
    return {
        "display_name": result.get("display_name") or f"Pinned location ({latitude}, {longitude})",
        "latitude": float(latitude),
        "longitude": float(longitude),
    }


@subjects_bp.route("/location-search", methods=["GET"])
@admin_required
def search_locations():
    query = (request.args.get("q") or "").strip()
    if len(query) < 3:
        return api_response(False, [], "Enter at least 3 characters to search locations.", 400)

    try:
        matches = _search_locations(query)
    except requests.RequestException:
        return api_response(False, [], "Unable to fetch location suggestions right now.", 502)

    return api_response(True, matches, "Location suggestions fetched successfully.")


@subjects_bp.route("/location-reverse", methods=["GET"])
@admin_required
def reverse_geocode_location():
    latitude = request.args.get("latitude")
    longitude = request.args.get("longitude")

    if latitude in [None, ""] or longitude in [None, ""]:
        return api_response(False, None, "latitude and longitude are required.", 400)

    try:
        latitude_value = float(latitude)
        longitude_value = float(longitude)
    except ValueError:
        return api_response(False, None, "latitude and longitude must be valid numbers.", 400)

    try:
        location = _reverse_geocode(latitude_value, longitude_value)
    except requests.RequestException:
        return api_response(False, None, "Unable to resolve the selected map location right now.", 502)

    return api_response(True, location, "Map location resolved successfully.")


@subjects_bp.route("", methods=["POST"])
@admin_required
def add_subject():
    db, error = db_required()
    if error:
        return error

    payload = request.get_json(silent=True) or {}
    required_fields = _required_subject_fields()
    missing_fields = [field for field in required_fields if not payload.get(field)]
    if missing_fields:
        return api_response(False, None, f"Missing required fields: {', '.join(missing_fields)}.", 400)

    subject_code = payload["subject_code"].strip().upper()
    if db.subjects.find_one({"subject_code": subject_code}):
        return api_response(False, None, "A subject with this code already exists.", 409)

    try:
        subject = _parse_subject_payload(payload)
    except ValueError:
        return api_response(False, None, "Latitude, longitude, and radius must be valid numbers.", 400)

    if subject["allowed_radius_meters"] <= 0:
        return api_response(False, None, "Allowed radius must be greater than zero.", 400)

    subject["created_at"] = datetime.now(timezone.utc)

    db.subjects.insert_one(subject)
    return api_response(True, subject, "Subject created successfully.", 201)


@subjects_bp.route("/<subject_code>", methods=["PUT"])
@admin_required
def update_subject(subject_code):
    db, error = db_required()
    if error:
        return error

    existing_subject = db.subjects.find_one({"subject_code": subject_code.upper()})
    if not existing_subject:
        return api_response(False, None, "Subject not found.", 404)

    payload = request.get_json(silent=True) or {}
    payload["subject_code"] = subject_code.upper()
    required_fields = _required_subject_fields()
    missing_fields = [field for field in required_fields if not payload.get(field)]
    if missing_fields:
        return api_response(False, None, f"Missing required fields: {', '.join(missing_fields)}.", 400)

    try:
        subject = _parse_subject_payload(payload)
    except ValueError:
        return api_response(False, None, "Latitude, longitude, and radius must be valid numbers.", 400)

    if subject["allowed_radius_meters"] <= 0:
        return api_response(False, None, "Allowed radius must be greater than zero.", 400)

    subject["updated_at"] = datetime.now(timezone.utc)
    db.subjects.update_one({"subject_code": subject_code.upper()}, {"$set": subject})

    updated_subject = db.subjects.find_one({"subject_code": subject_code.upper()})
    return api_response(True, updated_subject, "Subject updated successfully.")


@subjects_bp.route("", methods=["GET"])
@jwt_required()
def get_subjects():
    db, error = db_required()
    if error:
        return error

    subjects = list(db.subjects.find().sort("subject_code", 1))
    return api_response(True, serialize_many(subjects), "Subjects fetched successfully.")


@subjects_bp.route("/<subject_code>", methods=["DELETE"])
@admin_required
def delete_subject(subject_code):
    db, error = db_required()
    if error:
        return error

    result = db.subjects.delete_one({"subject_code": subject_code.upper()})
    if result.deleted_count == 0:
        return api_response(False, None, "Subject not found.", 404)

    db.attendance.delete_many({"subject_code": subject_code.upper()})
    db.marks.delete_many({"subject_code": subject_code.upper()})
    return api_response(True, None, "Subject deleted successfully.")
