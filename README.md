# Smart Campus Student Portal

![React](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61dafb?style=for-the-badge&logo=react&logoColor=06141b)
![Flask](https://img.shields.io/badge/Backend-Flask-111827?style=for-the-badge&logo=flask&logoColor=white)
![MongoDB](https://img.shields.io/badge/Database-MongoDB%20Atlas-10b981?style=for-the-badge&logo=mongodb&logoColor=white)
![AWS](https://img.shields.io/badge/Cloud-AWS%20EC2%20%2B%20S3-f59e0b?style=for-the-badge&logo=amazonaws&logoColor=111827)
![Docker](https://img.shields.io/badge/Containers-Docker-2563eb?style=for-the-badge&logo=docker&logoColor=white)
![Jenkins](https://img.shields.io/badge/CI%2FCD-Jenkins-c2410c?style=for-the-badge&logo=jenkins&logoColor=white)

Smart Campus Student Portal is a full-stack student management platform built for a cloud and DevOps academic project. It combines face-recognition attendance, academic tracking, announcements, AWS object storage, Dockerized deployment, and Jenkins-based CI/CD in one polished demo application.

## 1. Project Overview

### Core features
- Student and admin authentication with JWT
- Student management with face image upload to AWS S3
- Face-based attendance marking flow
- Attendance analytics with charts and performance status
- Marks management and subject-wise academic cards
- Admin subject management and announcement posting
- Docker, Docker Compose, and Jenkins pipeline support

### Roles
- `Student`: view dashboard, mark attendance, check marks, track announcements, view profile
- `Admin`: manage students, subjects, marks, attendance records, and announcements

## 2. Architecture Diagram

```text
┌──────────────────────┐
│     React + Vite     │
│   Tailwind / Motion  │
└──────────┬───────────┘
           │ HTTP / JWT
           ▼
┌──────────────────────┐
│     Flask API        │
│ Auth / Students      │
│ Attendance / Marks   │
│ Subjects / Notices   │
└───────┬───────┬──────┘
        │       │
        │       ├────────────────────────┐
        │                                │
        ▼                                ▼
┌───────────────┐               ┌──────────────────┐
│ MongoDB Atlas │               │     AWS S3       │
│ students      │               │ face images      │
│ attendance    │               │ faces/<id>.jpg   │
│ marks         │               └──────────────────┘
│ subjects      │
│ announcements │
└───────────────┘

Deployment / DevOps:
GitHub -> Jenkins -> Docker Compose -> EC2 (Ubuntu 22.04)
```

## 3. Prerequisites

- Node.js 18+
- npm 9+
- Python 3.10+
- MongoDB Atlas cluster
- AWS S3 bucket
- Docker + Docker Compose
- Jenkins on Ubuntu EC2

## 4. Local Setup Steps

1. Clone the repository and move into the project root.
2. Copy `.env.example` to `.env`.
3. Fill in the runtime values:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `AWS_ACCESS_KEY_ID`
   - `AWS_SECRET_ACCESS_KEY`
   - `AWS_REGION`
   - `S3_BUCKET_NAME`
   - `S3_OBJECT_VISIBILITY=private` by default, or `public` only if you intentionally want raw S3 object URLs to open in a browser
   - `EC2_PUBLIC_IP` if you want EC2 origin whitelisting
   - `VITE_API_URL=http://localhost:5000`
4. Install frontend dependencies:

```bash
cd frontend
npm install
npm run dev
```

5. Install backend dependencies in a virtual environment:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
flask --app app run --host=0.0.0.0 --port=5000
```

6. Seed demo data:

```bash
cd backend
python seed.py
```

### Default seeded admin
- Email: `admin@campus.edu`
- Password: `Admin@123`

### Sample student password
- Password for seeded students: `Student@123`

## 5. Docker Setup Steps

1. Create `.env` in the project root.
2. Confirm the backend environment variables are set.
3. Run:

```bash
docker-compose up --build
```

4. App endpoints:
- Frontend: `http://localhost`
- Backend: `http://localhost:5000/api/health`

## 6. AWS Deployment Steps

1. Launch an Ubuntu 22.04 EC2 `t2.micro`.
2. Open inbound ports:
- `22` for SSH
- `80` for frontend
- `5000` for backend
- `8080` for Jenkins
3. SSH into the server and run:

```bash
chmod +x setup_ec2.sh
./setup_ec2.sh
```

4. Install or copy the project onto EC2.
5. Create a production `.env` file in the project root.
6. Ensure MongoDB Atlas IP access allows EC2 access. For demo use, whitelist `0.0.0.0/0`.
7. Run the stack:

```bash
docker-compose up -d --build
```

## 7. Jenkins Pipeline Setup

1. Open Jenkins at `http://<EC2_PUBLIC_IP>:8080`.
2. Unlock Jenkins with `/var/lib/jenkins/secrets/initialAdminPassword`.
3. Install recommended plugins.
4. Add Jenkins to the Docker group:

```bash
sudo usermod -aG docker jenkins
sudo systemctl restart jenkins
```

5. Create a pipeline job pointing to this repository.
6. Use the root `Jenkinsfile`.
7. Add a GitHub webhook for Jenkins to trigger builds on push.
8. Confirm the `.env` file exists on the EC2 host before the pipeline runs.

## 8. API Documentation

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/auth/login` | Public | Login student or admin |
| `POST` | `/api/auth/register` | Admin | Register a student |
| `GET` | `/api/auth/me` | JWT | Get current user |
| `GET` | `/api/students` | Admin | List all students |
| `POST` | `/api/students` | Admin | Create student and upload face image |
| `GET` | `/api/students/<student_id>` | Owner/Admin | Get one student |
| `PUT` | `/api/students/<student_id>` | Admin | Update student |
| `DELETE` | `/api/students/<student_id>` | Admin | Delete student |
| `POST` | `/api/attendance/mark-face` | Student | Verify face and mark attendance |
| `GET` | `/api/attendance/<student_id>` | Owner/Admin | Student attendance records |
| `GET` | `/api/attendance/summary/<student_id>` | Owner/Admin | Subject-wise attendance summary |
| `GET` | `/api/attendance/all` | Admin | All attendance records |
| `POST` | `/api/marks` | Admin | Add or update marks |
| `GET` | `/api/marks/<student_id>` | Owner/Admin | Student marks |
| `GET` | `/api/marks/all` | Admin | All marks records |
| `POST` | `/api/subjects` | Admin | Add subject |
| `GET` | `/api/subjects` | JWT | List subjects |
| `DELETE` | `/api/subjects/<subject_code>` | Admin | Delete subject |
| `POST` | `/api/announcements` | Admin | Post announcement |
| `GET` | `/api/announcements` | JWT | Latest 10 announcements |
| `DELETE` | `/api/announcements/<id>` | Admin | Delete announcement |

## 9. Screenshots

Add project screenshots here after running the application:

- `Home page`
- `Login page`
- `Student dashboard`
- `Face attendance page`
- `Admin dashboard`
- `Manage students`
- `Jenkins pipeline success`

## 10. Folder Structure

```text
frontend/
backend/
docker-compose.yml
Jenkinsfile
setup_ec2.sh
.env.example
README.md
```

## Notes

- The backend reads environment values through `python-dotenv`.
- JWT access tokens expire after 24 hours.
- Face encodings are stored in MongoDB as plain lists.
- `.env` is ignored through `.gitignore`.
- To make raw S3 object URLs directly viewable, set `S3_OBJECT_VISIBILITY=public` and configure the S3 bucket for public object reads.
- For a real production deployment, rotate secrets regularly and avoid exposing credentials in public places.
