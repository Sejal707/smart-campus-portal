# Smart Campus Student Portal

**Prepared by:** Sejal Sharma  
**Registration Number:** RA2211003010208

![React](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61dafb?style=for-the-badge&logo=react&logoColor=06141b)
![Flask](https://img.shields.io/badge/Backend-Flask-111827?style=for-the-badge&logo=flask&logoColor=white)
![MongoDB](https://img.shields.io/badge/Database-MongoDB%20Atlas-10b981?style=for-the-badge&logo=mongodb&logoColor=white)
![AWS](https://img.shields.io/badge/Cloud-AWS%20EC2%20%2B%20S3-f59e0b?style=for-the-badge&logo=amazonaws&logoColor=111827)
![Docker](https://img.shields.io/badge/Containers-Docker-2563eb?style=for-the-badge&logo=docker&logoColor=white)
![Jenkins](https://img.shields.io/badge/CI%2FCD-Jenkins-c2410c?style=for-the-badge&logo=jenkins&logoColor=white)

This document is intentionally detailed so it can be used as source material for a full college project report, viva preparation, or ChatGPT prompt. It explains what the Smart Campus Student Portal is, what has been built, what cloud and DevOps services are used, how the system works internally, what deployment work has been done, what issues were faced, and what the final project demonstrates.

## 1. Project Title

**Smart Campus Student Portal: A Cloud and DevOps Enabled Student Management and Face Attendance System**

## 2. Project Overview

Smart Campus Student Portal is a full-stack academic management platform designed as a college cloud and DevOps project. The system combines student information management, marks tracking, announcements, subject administration, face-based attendance, classroom location validation, AWS cloud storage, Dockerized deployment, and Jenkins-based CI/CD into one integrated web application.

The main idea behind the project is to move common student administration tasks into a single portal while also demonstrating practical use of modern cloud and DevOps tools. Instead of treating cloud, CI/CD, and containerization as separate theoretical topics, this project uses them in a working end-to-end application.

## 3. Problem Statement

Traditional student attendance and academic tracking systems often rely on manual processes, scattered spreadsheets, isolated software tools, or paper records. These approaches lead to:

- delayed record updates
- higher chances of attendance fraud
- limited visibility for students
- difficulty managing student data centrally
- weak integration with cloud infrastructure and automation pipelines

This project addresses that gap by creating a smart web portal in which:

- students can track attendance, marks, announcements, and profile data
- admins can manage students, subjects, marks, and records from one place
- face registration and face verification reduce proxy attendance
- classroom geolocation adds another verification layer
- AWS, Docker, and Jenkins demonstrate real cloud and DevOps usage

## 4. Objectives

The key objectives of the project are:

- to build a complete full-stack student portal with separate student and admin roles
- to implement face-based attendance using Python face recognition
- to store student face images in AWS S3
- to store academic and attendance data in MongoDB Atlas
- to deploy the application using Docker containers
- to host the system on AWS EC2
- to configure Jenkins for automated deployment using a pipeline
- to create a visually strong interface suitable for college project demonstration

## 5. Final System Summary

The final system includes:

- a public landing page and login page
- student signup with face registration
- student dashboard with attendance and academic summary
- face attendance verification using webcam capture
- location-aware attendance checks based on classroom coordinates
- attendance analytics and subject-wise percentage views
- marks display per subject
- announcements timeline
- student profile page with face image support
- admin dashboard and admin controls
- student management with face image upload
- subject management with edit support and map-based location selection
- marks entry and attendance record management
- MongoDB Atlas integration
- AWS S3 integration
- Docker and Docker Compose support
- Jenkins pipeline configuration for CI/CD
- EC2 deployment support

## 6. Technology Stack

### Frontend

- React.js with Vite
- Tailwind CSS
- Framer Motion
- Lucide React
- Recharts
- React Router
- Axios
- Leaflet and React Leaflet for map-based location selection

### Backend

- Python Flask
- Flask-CORS
- Flask-JWT-Extended
- Flask-PyMongo
- python-dotenv
- boto3
- OpenCV and `face_recognition`
- Pillow
- NumPy

### Database and Cloud

- MongoDB Atlas for cloud database
- AWS S3 for face image storage
- AWS EC2 for deployment host

### DevOps and Deployment

- Docker
- Docker Compose
- Jenkins
- GitHub

## 7. Project Architecture
 
![Smart Campus Architecture](docs/architecture-diagram.svg)

Architecture source files:

- SVG export: [docs/architecture-diagram.svg](</C:/Users/Sejal Sharma/OneDrive/Desktop/smartcampusapp/docs/architecture-diagram.svg>)
- Mermaid source: [docs/architecture-diagram.mmd](</C:/Users/Sejal Sharma/OneDrive/Desktop/smartcampusapp/docs/architecture-diagram.mmd>)

### Architecture explanation

- Users access the portal through the React frontend running in the browser.
- The frontend communicates with the Flask backend using HTTP requests and JWT-based authentication.
- The backend handles login, student management, subjects, attendance, marks, announcements, and face verification.
- MongoDB Atlas stores structured application data such as students, subjects, attendance, marks, and announcements.
- AWS S3 stores registered face images for each student.
- OpenStreetMap Nominatim is used for subject location search and reverse geocoding in the map picker flow.
- GitHub, Jenkins, Docker Compose, and AWS EC2 together form the deployment pipeline for the project.
 
```text
┌──────────────────────────────────────────────┐
│                Frontend Layer                │
│ React + Vite + Tailwind + Motion + Charts   │
│ Student UI + Admin UI + Protected Routes    │
└──────────────────────┬───────────────────────┘
                       │
                       │ HTTP / JSON / JWT
                       ▼
┌──────────────────────────────────────────────┐
│                Backend Layer                 │
│ Flask REST API                              │
│ Auth | Students | Subjects | Attendance     │
│ Marks | Announcements | Face Logic          │
└───────────────┬─────────────────┬────────────┘
                │                 │
                │                 │
                ▼                 ▼
┌────────────────────────┐   ┌───────────────────────┐
│     MongoDB Atlas      │   │       AWS S3          │
│ students               │   │ faces/<student_id>.jpg│
│ admins                 │   │ stored face images    │
│ subjects               │   └───────────────────────┘
│ attendance             │
│ marks                  │
│ announcements          │
└────────────────────────┘

Deployment flow:
GitHub -> Jenkins -> Docker Compose -> AWS EC2
```

## 8. Roles in the System

### Student Role

Students can:

- sign up with their details and face registration
- log in using email and password
- view a dashboard with attendance and announcements
- mark attendance through webcam face verification
- verify attendance only if present inside the allowed classroom location radius
- view subject-wise attendance summaries
- view marks for each subject
- view recent announcements
- view profile details

### Admin Role

Admins can:

- log in to the admin panel
- create and manage students
- upload student face images
- create, edit, and delete subjects
- assign classroom locations to subjects
- search or choose classroom locations from a map
- add marks for students
- view full attendance records
- post and delete announcements

## 9. Frontend Implementation Details

The frontend is built with React and Vite and follows a dark glassmorphism design theme. The main goals on the UI side were visual quality, role separation, and usability for demo purposes.

### Main frontend pages

- `Home.jsx`
  - public landing page
  - feature highlights
  - CTA buttons for login and signup

- `Login.jsx`
  - role-based login for student and admin
  - loading and error handling

- `Signup.jsx`
  - public student registration form
  - face capture or face upload as part of registration
  - automatic login after successful signup

- `StudentDashboard.jsx`
  - summary cards
  - attendance overview
  - announcements
  - quick navigation

- `FaceAttendance.jsx`
  - subject selection
  - webcam capture
  - geolocation capture
  - attendance marking result

- `AttendancePage.jsx`
  - subject-wise attendance table
  - percentage display
  - visual status indicators

- `MarksPage.jsx`
  - subject cards
  - marks breakdown
  - performance visualization

- `AnnouncementsPage.jsx`
  - timeline-style announcements

- `ProfilePage.jsx`
  - student identity card style profile view
  - face image display

- `AdminDashboard.jsx`
  - overall portal stats
  - admin action shortcuts

- `ManageStudents.jsx`
  - student table
  - add, edit, delete actions
  - face image upload handling

- `ManageSubjects.jsx`
  - subject listing
  - create subject
  - edit subject
  - set classroom location
  - open map picker
  - search location suggestions

- `AddMarks.jsx`
  - admin form to assign marks

- `AttendanceRecords.jsx`
  - admin view of all attendance logs

### Frontend routing and security

The application uses:

- public routes for home, login, and signup
- protected student routes
- protected admin routes
- an auth context to keep track of user, role, and token
- local storage persistence for session continuity

## 10. Backend Implementation Details

The backend is built using Flask and structured around route blueprints. It follows a modular pattern so each major functional area has its own route file.

### Main backend files

- `backend/app.py`
  - initializes Flask
  - enables CORS
  - configures JWT
  - connects to MongoDB Atlas
  - registers all blueprints
  - defines `/api/health`

- `backend/config.py`
  - loads environment variables with `python-dotenv`
  - sets MongoDB URI, JWT secret, AWS settings, CORS origins, and token expiry

- `backend/models/schemas.py`
  - shared helpers for API responses, access checks, serialization, indexes, and default admin creation

### Route modules

- `routes/auth.py`
  - login
  - admin-created student registration
  - public student signup
  - current user endpoint

- `routes/students.py`
  - student CRUD operations
  - face image handling
  - secure profile retrieval

- `routes/attendance.py`
  - face attendance marking
  - location validation
  - duplicate attendance prevention
  - attendance summary
  - admin attendance records

- `routes/marks.py`
  - add and fetch marks

- `routes/subjects.py`
  - add, edit, list, and delete subjects
  - location search and reverse geocoding

- `routes/announcements.py`
  - add, fetch, and delete announcements

## 11. Authentication and Authorization

The project uses JWT-based authentication.

### Authentication flow

- student or admin submits email and password
- backend validates credentials
- backend returns a JWT access token
- frontend stores token and user info
- Axios interceptor attaches token to protected requests

### Authorization flow

Custom decorators and role checks ensure that:

- only admins can manage students, subjects, marks, and announcements
- only students can use the attendance marking endpoint
- student-specific endpoints can be accessed either by the student owner or by an admin

### Security details implemented

- passwords are hashed using `werkzeug.security`
- JWT access tokens expire after 24 hours
- secrets are loaded from environment variables
- `.env` is not meant to be committed

## 12. Face Registration and Face Verification

Face-based attendance is one of the core features of the project.

### Face registration

Face registration happens in two flows:

- public student signup
- admin-created student entry with optional face upload

During registration:

- the student uploads or captures a face image
- the backend uploads the image to AWS S3
- a temporary presigned URL is generated if needed
- the backend extracts a face encoding using `face_recognition`
- the encoding is stored in MongoDB as a plain list

### Face verification

During attendance:

- the student opens the webcam page
- the browser captures a live image frame
- the image is converted to base64
- the backend decodes it and extracts a live face encoding
- the stored face encoding is retrieved from MongoDB
- `face_recognition.compare_faces()` verifies the match using tolerance `0.5`

If no face is detected or the match fails, attendance is rejected.

## 13. Location-Based Attendance Verification

An extra layer of verification was added so students cannot easily mark attendance from outside the classroom.

### How it works

- each subject stores a classroom location
- the location includes:
  - location name
  - latitude
  - longitude
  - allowed radius in meters
- while marking attendance, the browser sends:
  - latitude
  - longitude
  - location accuracy
- the backend calculates the distance from the configured subject location
- attendance is allowed only if the student is inside the allowed radius

### Why this feature is important

This makes the attendance system stronger because face verification alone does not prove that the student is inside the actual classroom.

### Important technical note

Browser geolocation usually works best on:

- `localhost`
- `https://...`

On plain public `http://<EC2_IP>` deployments, location permission may be blocked by the browser. This is a known browser security behavior, not a project logic issue.

## 14. Subject Location Search and Map Picker

The admin subject module was extended beyond manual coordinate entry.

### Implemented capabilities

- admin can type a location name and get suggestion results
- suggestions come from OpenStreetMap Nominatim
- admin can select one suggestion and auto-fill coordinates
- admin can also open a map picker modal
- admin can click on the map to pin a classroom
- reverse geocoding is used to derive a readable location label
- admin can edit already created subjects and update the assigned location

This feature improves usability and makes the demo more professional.

## 15. AWS S3 Integration

AWS S3 is used to store face images.

### S3 workflow

- backend receives face image bytes
- image is uploaded to S3 under:

```text
faces/<student_id>.jpg
```

- the stored S3 object URL is saved in the database
- when secure viewing is needed, the app can generate a presigned URL

### Object visibility support

Two modes are supported:

- `private`
  - recommended for student face images
  - raw object URL will not open directly unless a presigned URL is generated

- `public`
  - if explicitly configured and bucket policy allows public reads
  - raw object URL can open directly in browser

This was added because direct object URL viewing was a user requirement for demo purposes, but the secure default remains private.

## 16. MongoDB Atlas Integration

MongoDB Atlas is used as the cloud database. The application stores all dynamic data in collections such as:

- `students`
- `admins`
- `subjects`
- `attendance`
- `marks`
- `announcements`

### Data stored in `students`

- student ID
- name
- email
- hashed password
- department
- semester
- S3 face image URL
- face encoding list
- role
- timestamps

### Data stored in `attendance`

- student ID
- student name
- subject code
- subject name
- date
- status
- marked by
- location verification data

This structure supports analytics, dashboard summaries, and admin reporting.

## 17. Seed Data and Demo Readiness

A seed script was created to make the project demo-ready quickly.

### Seeded content

- 1 default admin
- 5 sample students
- 4 sample subjects
- 10 days of attendance data
- marks for all students and subjects
- 3 announcements

### Seeded admin credentials

- email: `admin@campus.edu`
- password: `Admin@123`

### Seeded student example

- email: `sejal@college.edu`
- password: `Student@123`

## 18. API Design

All API responses follow a consistent structure:

```json
{
  "success": true,
  "data": {},
  "message": "Operation completed successfully."
}
```

### Main API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | API health check |
| `POST` | `/api/auth/login` | Login student or admin |
| `POST` | `/api/auth/register` | Admin registers a student |
| `POST` | `/api/auth/signup` | Public student signup with face registration |
| `GET` | `/api/auth/me` | Get current user |
| `GET` | `/api/students` | Admin gets all students |
| `POST` | `/api/students` | Admin creates student |
| `PUT` | `/api/students/<student_id>` | Admin updates student |
| `DELETE` | `/api/students/<student_id>` | Admin deletes student |
| `POST` | `/api/attendance/mark-face` | Mark attendance using face and location |
| `GET` | `/api/attendance/<student_id>` | Student/admin gets attendance records |
| `GET` | `/api/attendance/summary/<student_id>` | Student/admin gets subject-wise percentages |
| `GET` | `/api/attendance/all` | Admin gets all records |
| `POST` | `/api/marks` | Admin adds or updates marks |
| `GET` | `/api/marks/<student_id>` | Get marks by student |
| `GET` | `/api/marks/all` | Admin gets all marks |
| `POST` | `/api/subjects` | Admin adds subject |
| `PUT` | `/api/subjects/<subject_code>` | Admin edits subject |
| `GET` | `/api/subjects` | Get all subjects |
| `GET` | `/api/subjects/location-search?q=...` | Search location suggestions |
| `GET` | `/api/subjects/location-reverse?...` | Reverse geocode map pin |
| `DELETE` | `/api/subjects/<subject_code>` | Delete subject |
| `POST` | `/api/announcements` | Admin posts announcement |
| `GET` | `/api/announcements` | Get latest announcements |
| `DELETE` | `/api/announcements/<id>` | Delete announcement |

## 19. Frontend Design Direction

The UI was intentionally designed to look like a modern college demo project rather than a plain CRUD dashboard.

### Design elements used

- deep navy background
- electric blue and cyan accents
- glassmorphism cards
- hover glow effects
- responsive sidebar
- stat cards
- animated counters
- charts for attendance
- timeline and card-based layouts

This makes the portal more presentable during evaluation.

## 20. Dockerization

The project was containerized to support reproducible deployment.

### Frontend container

- uses Node to build the Vite React application
- serves the final build through Nginx
- supports SPA routing

### Backend container

- uses Python 3.10 slim image
- installs required Python packages and native dependencies
- runs the app with Gunicorn on port `5000`

### Docker Compose

The compose setup runs:

- frontend on host port `3000`
- backend on host port `5000`

It also centralizes `.env` usage for deployment.

## 21. AWS EC2 Deployment Work

The project was prepared for EC2 deployment on Ubuntu.

### EC2 work completed

- Ubuntu EC2 instance selected as deployment host
- required security group ports identified and configured
- app tested through EC2 public IP access
- Docker-based deployment used on EC2
- Jenkins made accessible through EC2 on port `8080`

### Ports used

- `22` for SSH
- `3000` for frontend access in the current deployment flow
- `5000` for backend API
- `8080` for Jenkins

### Host setup support

The repository includes `setup_ec2.sh` to help install:

- Docker
- Docker Compose
- Java
- Jenkins

## 22. Jenkins and CI/CD Work

Jenkins is part of the DevOps demonstration for this project.

### Jenkins objective

To automate deployment steps so that code stored in GitHub can be checked out, built, containerized, and started on EC2.

### Jenkins work completed

- Jenkins server made accessible on EC2
- GitHub repository connected to Jenkins job
- pipeline job created
- build failure logs analyzed
- Jenkinsfile improved for better reliability and demo clarity

### Jenkinsfile improvements added

- explicit checkout stage
- separate verify tools stage
- frontend and backend image build stages
- compose build/down/up stages
- health check stage
- comments added for demo explanation
- support for modern `docker compose`
- fallback support for `docker-compose`
- `.env` handling without hardcoding secrets

### Important Jenkins observation

The first Jenkins build failed because the Jenkins runtime did not have `docker-compose` available. This was a real deployment issue discovered during testing, and the pipeline was then adjusted to handle modern Docker Compose syntax more safely.

This is useful to mention in the final report because it shows genuine troubleshooting and iterative DevOps improvement.

## 23. Git and Version Control Work

GitHub is used as the source control system for the project.

### Git-related work completed

- project codebase maintained in Git
- remote repository configured on GitHub
- changes pushed to the `main` branch
- Jenkins pipeline linked to the GitHub repository

This supports traceability, collaboration, and CI/CD demonstration.

## 24. Environment Variables Used

Sensitive values are read from environment variables and not meant to be hardcoded in source code.

### Example environment variables

```env
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret_key
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=ap-south-1
S3_BUCKET_NAME=smart-campus-faces-sejal
S3_OBJECT_VISIBILITY=private
FLASK_ENV=development
EC2_PUBLIC_IP=52.66.43.181
VITE_API_URL=http://localhost:5000
```

## 25. Folder Structure

```text
smart-campus-portal/
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── backend/
│   ├── face_module/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── app.py
│   ├── config.py
│   ├── seed.py
│   ├── requirements.txt
│   └── Dockerfile
├── docker-compose.yml
├── Jenkinsfile
├── setup_ec2.sh
└── README.md
```

## 26. Local Execution Steps

### Backend locally

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python seed.py
python app.py
```

### Frontend locally

```bash
cd frontend
npm install
npm run dev
```

### Local URLs

- frontend: `http://localhost:3000`
- backend: `http://localhost:5000`
- health check: `http://localhost:5000/api/health`

## 27. Docker Execution Steps

```bash
docker compose up --build
```

Then:

- frontend becomes available through the mapped frontend port
- backend becomes available through port `5000`

To seed demo data inside Docker:

```bash
docker compose exec backend python seed.py
```

## 28. Project Features Completed

The following functional work has been completed in the project:

- public landing page
- login page
- public student signup
- admin and student role separation
- JWT-based authentication
- student dashboard
- admin dashboard
- student CRUD
- subject CRUD
- subject editing
- location search for subjects
- map-based subject location picker
- marks management
- announcements management
- attendance records module
- face image upload to S3
- face encoding storage
- face verification during attendance
- attendance duplicate prevention
- location verification during attendance
- MongoDB Atlas integration
- Dockerization
- EC2 deployment preparation
- Jenkins pipeline preparation and refinement

## 29. Issues Faced During Development and Deployment

This section is especially useful for report writing and viva discussion.

### 1. `face_recognition` and `dlib` builds are slow

The backend depends on native libraries, so the first Docker build can take a long time, especially while compiling `dlib`.

### 2. EC2 free-tier disk space is limited

Backend Docker builds with native dependencies can fail on small root volumes with errors like:

- `No space left on device`

This became a real deployment issue during EC2 testing.

### 3. Jenkins runtime may not have Docker Compose

The initial Jenkins build failed with:

```text
docker-compose: not found
```

This showed that Jenkins configuration and pipeline scripts need to match the host runtime.

### 4. Browser geolocation on plain HTTP

Location-based attendance may not work on plain public HTTP deployments because browsers usually require HTTPS for geolocation access.

### 5. S3 object URLs and visibility

Raw S3 object URLs do not open when the object is private, which is the safer default. Public-read behavior requires bucket-level and object-level configuration.

## 30. How These Issues Were Handled

- Docker build expectations were clarified for `dlib`
- backend Dockerfile was reviewed to keep the image simpler
- deployment files were updated to use modern Docker Compose syntax
- Jenkinsfile was rewritten with clear stages and fallback logic
- S3 support was extended for secure presigned viewing and optional public object URLs
- location-based attendance behavior was documented as HTTPS-sensitive

## 31. Cloud Services Actually Used

This project demonstrates real use of cloud services in the following ways:

### AWS EC2

- host machine for deployment
- public IP access for the application
- Jenkins server access

### AWS S3

- storage for student face images

### MongoDB Atlas

- cloud-hosted application database

### GitHub

- source code repository
- version control
- Jenkins pipeline source

### Jenkins

- CI/CD orchestration

## 32. How to Demonstrate the Project to Faculty

A clean demo sequence can be:

1. Show the app running in browser.
2. Log in as admin.
3. Open manage students and manage subjects.
4. Show subject location setup through search or map picker.
5. Add or inspect a student with face registration.
6. Log in as a student.
7. Open face attendance.
8. Show that attendance requires both face and classroom location.
9. Show MongoDB Atlas collections.
10. Show AWS S3 bucket with stored face image.
11. Show GitHub repository.
12. Show Jenkins pipeline job and stages.
13. Show EC2 public IP access.

## 33. Suggested Screenshots for Final Report

If a formal report is being prepared, these screenshots are the most useful:

- home page
- login page
- signup page
- student dashboard
- face attendance page
- attendance summary page
- marks page
- profile page
- admin dashboard
- manage students page
- manage subjects page
- map picker modal
- AWS S3 bucket with uploaded face image
- MongoDB Atlas collections
- EC2 instance overview
- security group inbound rules
- Jenkins home page
- Jenkins pipeline configuration
- Jenkins build output or stage view
- Docker container status

## 34. Scope for Future Enhancements

Possible future improvements include:

- HTTPS deployment for better browser support
- face liveness detection
- role-based faculty accounts
- timetable integration
- email or push notifications
- downloadable reports
- analytics dashboard for faculty and HOD
- attendance history charts over time
- mobile-responsive refinements

## 35. Conclusion

Smart Campus Student Portal successfully combines academic management, cloud integration, and DevOps concepts in one real application. The project goes beyond a simple CRUD website by including face registration, face verification, location-based attendance rules, AWS S3 storage, MongoDB Atlas hosting, Dockerized deployment, and Jenkins pipeline work.

From a college project perspective, it demonstrates:

- frontend development
- backend API design
- cloud service integration
- authentication and security basics
- containerization
- CI/CD workflow understanding
- deployment troubleshooting

It is suitable for final presentation, viva explanation, and written report submission because it shows both technical implementation and real-world DevOps challenges.

## 36. Notes for ChatGPT Report Generation

If this README is being pasted into ChatGPT to generate a formal report, the report should:

- keep the project name as **Smart Campus Student Portal**
- mention the student as **Sejal Sharma**
- mention the registration number as **RA2211003010208**
- treat the project as a **Cloud and DevOps college project**
- include chapters such as introduction, literature survey, system design, implementation, deployment, results, challenges, and conclusion
- present the project professionally with academic language
- use the sections in this README as factual source material
- include screenshots wherever placeholders or references are available

## 37. References and Tools Used

- React official documentation
- Vite documentation
- Flask documentation
- Flask-JWT-Extended documentation
- MongoDB Atlas documentation
- AWS EC2 documentation
- AWS S3 documentation
- Docker documentation
- Docker Compose documentation
- Jenkins documentation
- `face_recognition` library documentation
- OpenStreetMap Nominatim documentation

## 38. Repository Notes

- This project uses environment variables for runtime configuration.
- Sensitive secrets should never be committed to Git.
- Any exposed cloud or GitHub credentials should be rotated immediately before real deployment or public sharing.
- The project README is intentionally detailed and can act as the base material for a full report, PPT, or viva notes.
