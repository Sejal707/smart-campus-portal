from datetime import datetime, timedelta, timezone
import random

from werkzeug.security import generate_password_hash

from app import create_app
from models.schemas import ensure_default_admin, ensure_indexes, get_db


def seed_students(db):
    students = [
        {
            "student_id": "RA2211003010208",
            "name": "Sejal Sharma",
            "email": "sejal@college.edu",
            "department": "CSE",
            "semester": 6,
        },
        {
            "student_id": "RA2211003010209",
            "name": "Aarav Gupta",
            "email": "aarav@college.edu",
            "department": "CSE",
            "semester": 6,
        },
        {
            "student_id": "RA2211003010210",
            "name": "Diya Menon",
            "email": "diya@college.edu",
            "department": "IT",
            "semester": 6,
        },
        {
            "student_id": "RA2211003010211",
            "name": "Rohan Iyer",
            "email": "rohan@college.edu",
            "department": "AIML",
            "semester": 6,
        },
        {
            "student_id": "RA2211003010212",
            "name": "Ananya Rao",
            "email": "ananya@college.edu",
            "department": "ECE",
            "semester": 6,
        },
    ]

    created = 0
    now = datetime.now(timezone.utc)
    for student in students:
        result = db.students.update_one(
            {"student_id": student["student_id"]},
            {
                "$set": {
                    "name": student["name"],
                    "email": student["email"],
                    "department": student["department"],
                    "semester": student["semester"],
                    "role": "student",
                    "updated_at": now,
                },
                "$setOnInsert": {
                    "password": generate_password_hash("Student@123"),
                    "face_image_url": "",
                    "face_encoding": [],
                    "created_at": now,
                },
            },
            upsert=True,
        )
        if result.upserted_id:
            created += 1
    return students, created


def seed_subjects(db):
    subjects = [
        {
            "subject_code": "CC601",
            "subject_name": "Cloud Computing",
            "faculty": "Dr. Priya Nair",
            "location_name": "Cloud Lab - Block A",
            "latitude": 19.07283,
            "longitude": 72.88261,
            "allowed_radius_meters": 90,
        },
        {
            "subject_code": "DV602",
            "subject_name": "DevOps",
            "faculty": "Prof. Rahul Shah",
            "location_name": "DevOps Lab - Block B",
            "latitude": 19.07295,
            "longitude": 72.88288,
            "allowed_radius_meters": 90,
        },
        {
            "subject_code": "DB603",
            "subject_name": "DBMS",
            "faculty": "Dr. Kavya Menon",
            "location_name": "Database Hall - Block C",
            "latitude": 19.07266,
            "longitude": 72.88249,
            "allowed_radius_meters": 90,
        },
        {
            "subject_code": "ML604",
            "subject_name": "Machine Learning",
            "faculty": "Dr. Vivek Anand",
            "location_name": "AI Lab - Block D",
            "latitude": 19.07271,
            "longitude": 72.88294,
            "allowed_radius_meters": 90,
        },
    ]

    created = 0
    now = datetime.now(timezone.utc)
    for subject in subjects:
        result = db.subjects.update_one(
            {"subject_code": subject["subject_code"]},
            {
                "$set": {
                    "subject_name": subject["subject_name"],
                    "faculty": subject["faculty"],
                    "location_name": subject["location_name"],
                    "latitude": subject["latitude"],
                    "longitude": subject["longitude"],
                    "allowed_radius_meters": subject["allowed_radius_meters"],
                    "updated_at": now,
                },
                "$setOnInsert": {"created_at": now},
            },
            upsert=True,
        )
        if result.upserted_id:
            created += 1
    return subjects, created


def seed_attendance(db, students, subjects):
    random.seed(42)
    today = datetime.now(timezone.utc).date()
    upserts = 0

    for student in students:
        for subject in subjects:
            for offset in range(10):
                class_date = today - timedelta(days=offset)
                status = "Present" if random.random() > 0.2 else "Absent"
                result = db.attendance.update_one(
                    {
                        "student_id": student["student_id"],
                        "subject_code": subject["subject_code"],
                        "date": class_date.isoformat(),
                    },
                    {
                        "$set": {
                            "student_name": student["name"],
                            "subject_name": subject["subject_name"],
                            "status": status,
                            "marked_by": "Seed Script" if status == "Absent" else "Face Recognition",
                            "created_at": datetime.combine(
                                class_date,
                                datetime.min.time(),
                                tzinfo=timezone.utc,
                            ),
                        }
                    },
                    upsert=True,
                )
                if result.upserted_id:
                    upserts += 1
    return upserts


def seed_marks(db, students, subjects):
    random.seed(7)
    upserts = 0
    now = datetime.now(timezone.utc)
    for student in students:
        for subject in subjects:
            internal_1 = random.randint(30, 48)
            internal_2 = random.randint(28, 49)
            assignment = random.randint(6, 10)
            result = db.marks.update_one(
                {
                    "student_id": student["student_id"],
                    "subject_code": subject["subject_code"],
                },
                {
                    "$set": {
                        "student_name": student["name"],
                        "subject_name": subject["subject_name"],
                        "internal_1": internal_1,
                        "internal_2": internal_2,
                        "assignment": assignment,
                        "total": internal_1 + internal_2 + assignment,
                        "updated_at": now,
                    },
                    "$setOnInsert": {"created_at": now},
                },
                upsert=True,
            )
            if result.upserted_id:
                upserts += 1
    return upserts


def seed_announcements(db):
    announcements = [
        {
            "title": "Welcome to Smart Campus Portal",
            "message": "Log in to explore your attendance, marks, and campus updates in one place.",
        },
        {
            "title": "Face Attendance Demo",
            "message": "Please upload a clear frontal face image before trying the attendance module.",
        },
        {
            "title": "DevOps Lab Submission",
            "message": "Submit your Docker and Jenkins screenshots before Friday 5:00 PM.",
        },
    ]

    created = 0
    now = datetime.now(timezone.utc)
    for index, announcement in enumerate(announcements):
        created_at = now - timedelta(days=index)
        result = db.announcements.update_one(
            {"title": announcement["title"]},
            {
                "$set": {
                    "message": announcement["message"],
                    "created_at": created_at,
                    "posted_by": "Admin",
                }
            },
            upsert=True,
        )
        if result.upserted_id:
            created += 1
    return created


def main():
    app = create_app()
    with app.app_context():
        db = get_db()
        if db is None:
            raise RuntimeError("Database is not configured. Set MONGO_URI before seeding.")

        ensure_indexes(db)
        ensure_default_admin(db)
        students, new_students = seed_students(db)
        subjects, new_subjects = seed_subjects(db)
        attendance_records = seed_attendance(db, students, subjects)
        marks_records = seed_marks(db, students, subjects)
        announcements = seed_announcements(db)

        print("Seed completed successfully.")
        print(f"Students added: {new_students}")
        print(f"Subjects added: {new_subjects}")
        print(f"Attendance upserts: {attendance_records}")
        print(f"Marks upserts: {marks_records}")
        print(f"Announcements upserts: {announcements}")


if __name__ == "__main__":
    main()
