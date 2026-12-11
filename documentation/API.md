# MediBook API Reference

Base URL: `http://localhost:5000/api`. Protected routes need the header `Authorization: Bearer <token>`.
Import these into Postman: set an environment variable `token` after login and use `{{token}}` in the Authorization tab.

## Auth

### POST /auth/register
```json
{ "fullName": "Test User", "email": "test@example.com", "mobile": "9876543210", "password": "Passw0rd1", "confirmPassword": "Passw0rd1" }
```
`201` -> `{ "message", "token", "user" }`. Errors: `400` validation (with `errors` per field), `409` email exists.

### POST /auth/login
```json
{ "email": "patient@medibook.com", "password": "Patient@123" }
```
`200` -> `{ "message", "token", "user" }`. `401` wrong credentials. Admin accounts get `403` here.

### POST /auth/admin/login
Same body. Only accepts users with role `admin`.

### GET /auth/me  (any logged-in user)

## Doctors (public)

- `GET /doctors?search=meera&specialization=1&hospital=1&limit=4` - active doctors, filters optional.
- `GET /doctors/:id` - doctor plus weekly availability.
- `GET /doctors/:id/slots?date=2026-12-15` -> `{ "slots": [ { "time": "09:30", "available": true } ] }`. Past dates return `400`.

## Appointments

- `POST /appointments` (patient)
```json
{ "doctorId": 2, "date": "2026-12-15", "time": "09:30", "reason": "Check-up" }
```
`201` returns the appointment with its unique `code` (e.g. `MB-20261209-10B899`) and status `pending`.
`400` past date / outside doctor's schedule, `409` slot already booked.
- `GET /appointments/my` (patient)
- `PATCH /appointments/:id/cancel` (patient own, or admin)
- `GET /appointments?status=pending` (admin)
- `PATCH /appointments/:id/confirm` (admin, only pending)

## Admin (role: admin)

- `GET /admin/stats` - totals plus analytics from the Python service (`analytics.available` is false if the service is offline).
- `GET /admin/doctors` - includes inactive doctors.
- `POST /admin/doctors`, `PUT /admin/doctors/:id`
```json
{ "name": "Dr. Test Doc", "specializationId": 1, "hospitalId": 1, "qualification": "MBBS", "experienceYears": 3, "consultationFee": 300, "photoUrl": "", "bio": "", "isActive": true }
```
- `DELETE /admin/doctors/:id` - deactivates (soft delete).

## Python service (port 8000)

- `GET /health`
- `GET /analytics/summary` -> total, confirmed, cancelled, pending, completed and `doctor_wise` counts.
