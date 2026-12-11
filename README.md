# MediBook - Local Hospital Appointment Booking System

MediBook is a full-stack web application where patients can find doctors at local hospitals, check real-time availability and book appointments online. Administrators manage doctors and appointments from a protected dashboard that also shows analytics calculated by a small Python (FastAPI) service.

> Built as a college project and portfolio piece to demonstrate the concepts from the IBM Full Stack Development course. All data is demonstration data. No real patient records are stored.

## Problem statement

Booking a doctor at a local hospital usually means phone calls, long queues and no way to see which time slots are free. Hospitals also struggle to track bookings and cancellations in one place.

## Objectives

- Let patients search doctors by name, specialization and hospital.
- Show only free time slots and prevent duplicate or past bookings.
- Give patients a simple dashboard to view and cancel appointments.
- Give admins a role-protected dashboard to manage doctors and appointments.
- Demonstrate a clean REST architecture with React, Node.js, MySQL and a Python microservice.

## Features

| Area | What it does |
|---|---|
| Home | Hero with search, featured specializations and doctors, how it works, why choose us |
| Auth | Patient registration and login, frontend + backend validation, bcrypt hashing, JWT |
| Find Doctors | Doctor cards from the database, search by name, filter by specialization and hospital |
| Book Appointment | Select doctor, date, time slot; server-side duplicate/past/unavailable checks; unique appointment ID |
| Patient Dashboard | Profile, totals, upcoming appointments, history, status, cancel appointment |
| Admin Dashboard | Separate admin login, totals, add/edit/deactivate doctors, view all appointments, confirm/cancel, Python analytics |

## Technology stack

- **Frontend:** HTML5, CSS3, JavaScript, React 18 (Vite), React Router, Axios, Lucide icons
- **Backend:** Node.js, Express.js, REST APIs, JWT, bcryptjs, mysql2 (parameterized queries), helmet, CORS
- **Database:** MySQL (`medibook_db`)
- **Analytics:** Python 3, FastAPI, PyMySQL
- **Tools:** VS Code, Git, GitHub, Postman

## Architecture

```mermaid
flowchart LR
  U[Browser<br/>React + Router + Axios] -->|REST / JSON + JWT| B[Node.js + Express API<br/>:5000]
  B -->|Parameterized SQL| D[(MySQL<br/>medibook_db)]
  B -->|GET /analytics/summary| P[Python FastAPI<br/>analytics :8000]
  P -->|Read-only SQL| D
```

```
MediBook/
├── frontend/          React app (pages, components, context, styles)
├── backend/           Express API (routes, controllers, middleware, services, config)
├── python-service/    FastAPI analytics microservice
├── database/          medibook_schema.sql (schema + sample data)
├── documentation/     API reference, GitHub upload guide
├── screenshots/       Screenshots used in this README
├── README.md
├── .gitignore
└── .env.example
```

## Database design

```mermaid
erDiagram
  users ||--o{ appointments : books
  doctors ||--o{ appointments : receives
  doctors ||--o{ doctor_availability : has
  specializations ||--o{ doctors : classifies
  hospitals ||--o{ doctors : employs
  users { int id PK string email UK string password_hash enum role }
  hospitals { int id PK string name UK string city }
  specializations { int id PK string name UK }
  doctors { int id PK int specialization_id FK int hospital_id FK decimal consultation_fee bool is_active }
  doctor_availability { int id PK int doctor_id FK tinyint day_of_week time start_time time end_time }
  appointments { int id PK string appointment_code UK int patient_id FK int doctor_id FK date appointment_date time appointment_time enum status }
```

Key design decisions:

- `doctor_availability` has a unique `(doctor_id, day_of_week)` and stores each doctor's weekly working hours and slot length. Slots are generated from it.
- `appointments.active_slot` is a generated column that is `NULL` for cancelled bookings. Its UNIQUE index guarantees two active appointments can never share a doctor, date and time, even if two people click at the same moment. A cancelled slot can be booked again.
- Doctors are deactivated (`is_active = 0`) instead of deleted, so appointment history is never lost.

## Installation

### Prerequisites

Node.js 18+, MySQL 8+, Python 3.10+, Git.

### 1. Database

```bash
mysql -u root -p < database/medibook_schema.sql
```

This creates `medibook_db`, all tables and sample data (3 hospitals, 8 specializations, 12 doctors, demo users and appointments).

### 2. Environment variables

```bash
cp .env.example .env        # Windows: copy .env.example .env
```

Open `.env` and set `DB_PASSWORD` and a long random `JWT_SECRET`.

### 3. Backend (Terminal 1)

```bash
cd backend
npm install
npm run dev
```

API runs at http://localhost:5000 (health check: `/api/health`).

### 4. Python analytics service (Terminal 2)

```bash
cd python-service
python -m venv venv
venv\Scripts\activate          # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --port 8000
```

Interactive docs: http://localhost:8000/docs

### 5. Frontend (Terminal 3)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## Demo accounts

| Role | Email | Password | Login page |
|---|---|---|---|
| Patient | patient@medibook.com | Patient@123 | `/login` |
| Admin | admin@medibook.com | Admin@123 | `/admin/login` |

## API overview

Full request/response examples are in [documentation/API.md](documentation/API.md).

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Public |
| POST | `/api/auth/admin/login` | Public (admin only) |
| GET | `/api/doctors?search=&specialization=&hospital=` | Public |
| GET | `/api/doctors/:id`, `/api/doctors/:id/slots?date=` | Public |
| POST | `/api/appointments` | Patient |
| GET | `/api/appointments/my` | Patient |
| PATCH | `/api/appointments/:id/cancel` | Patient (own) / Admin |
| GET | `/api/appointments` | Admin |
| PATCH | `/api/appointments/:id/confirm` | Admin |
| GET/POST/PUT/DELETE | `/api/admin/doctors` | Admin |
| GET | `/api/admin/stats` | Admin (includes Python analytics) |

## Security

Passwords hashed with bcrypt, JWT authentication, role-based authorization (patient/admin), parameterized SQL queries, server-side validation, secrets in environment variables, CORS restricted to the frontend origin, helmet security headers.

## Screenshots

| Home | Find Doctors |
|---|---|
| ![Home](screenshots/01-home.png) | ![Find Doctors](screenshots/02-find-doctors.png) |
| **Book Appointment** | **Confirmation** |
| ![Book](screenshots/04-book-appointment.png) | ![Confirmation](screenshots/05-confirmation.png) |
| **Patient Dashboard** | **Admin Overview** |
| ![Patient](screenshots/03-patient-dashboard.png) | ![Admin](screenshots/06-admin-overview.png) |
| **Admin Doctors** | **Admin Appointments** |
| ![Doctors](screenshots/07-admin-doctors.png) | ![Appointments](screenshots/08-admin-appointments.png) |

## Future scope

Email/SMS reminders, online payment, doctor login with own schedule editing, rescheduling, doctor reviews, multi-language support, deployment with Docker.

## License

Educational project. Free to use for learning.
