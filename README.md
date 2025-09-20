
# DoctorDesk

DoctorDesk is a full-stack appointment & practice management system for clinics and individual practitioners. It provides separate portals for Patients, Doctors, Chambers (receptionists/managers), and Admins. The system supports appointment booking, prescriptions (PDF export), doctor-chamber assignments, timeslots, image uploads (Cloudinary), and admin CRUD operations.

---

## Live demos

* Doctor & Chamber frontend : [https://doctor-desk-qhje.vercel.app](https://doctor-desk-qhje.vercel.app)  
  - Doctor login:  
    - email: `joseph.williams8@example.com`  
    - password: `123`  
  - Chamber login:  
    - email: `alrazi.hospital@ltd.bd`  
    - password: `123`

* Patient / User frontend : [https://doctor-desk-nu.vercel.app](https://doctor-desk-nu.vercel.app)  
  - Dummy user login:  
    - email: `dummy_user@gmail.com`  
    - password: `dummy@123`

* Admin dashboard : [https://doctor-desk-sll2.vercel.app](https://doctor-desk-sll2.vercel.app)  
  - Admin login:  
    - email: `admin@doctordesk.com`  
    - password: `admin@123`

---

## Key features

* Multi-role support: Patient, Doctor, Chamber, Admin (JWT auth)
* Browse doctors by specialty, search & suggestions
* Book, confirm, cancel appointments and manage timeslots
* Doctors: view appointments, add prescriptions (PDF), update profile & availability
* Chambers: assign/remove doctors, manage room numbers and doctor-data per chamber
* Admin: manage doctors, chambers, specialties, drugs, timeslots, billing
* Prescription & appointment confirmation PDF generation
* Cloudinary image uploads for doctor profiles
* PostgreSQL backend with simple SQL seeding scripts

---

## Repo layout

```

/admin/                      # Admin dashboard (React + Vite)
/package.json, src/ ...
/backend/                    # Express API, controllers, DB access, Cloudinary
/controllers/
/server.js
/db/seed.sql
/doctor\_chamber\_frontend/    # Doctor & Chamber frontend (React + Vite)
/src/pages/ChamberDashboard.jsx
/src/pages/AddPrescription.jsx
/frontend/                   # Patient frontend (React + Vite)
/src/pages/Doctors.jsx
/src/pages/Appointments.jsx

```

Important backend controllers:

* `backend/controllers/adminController.js`
* `backend/controllers/doctor_chamberController.js`

---

## Tech stack

* Frontend: React + Vite, React Router, Axios, Tailwind CSS (optional)
* Backend: Node.js, Express
* DB: PostgreSQL (node-postgres / `pg`)
* Auth: JWT
* Storage: Cloudinary (images)
* PDF: jsPDF or similar client libs

---

## Prerequisites

* Node.js 
* npm or yarn
* PostgreSQL (local or hosted)
* Cloudinary account (for image uploads)

---

## Environment variables (examples)

Create a `.env` in `backend/` (copy keys from `.env.example`)  
Frontends (Vite) should point to the backend API, e.g. in `doctor_chamber_frontend/.env` and `frontend/.env`:

```

VITE\_BACKEND\_URL=[http://localhost:5000](http://localhost:5000)

````

---

## Quick start (local)

1. Clone repo

```bash
git clone <repo-url>
cd DoctorDesk
````

2. Backend

```bash
cd backend
npm install
# create .env (see above)
npm start         # or `node server.js` for production
```

3. Patient frontend

```bash
cd ../frontend
npm install
npm run dev
```

4. Doctor & Chamber frontend

```bash
cd ../doctor_chamber_frontend
npm install
npm run dev
```

5. Admin panel

```bash
cd ../admin
npm install
npm run dev
```

Make sure each frontend's `.env` (VITE\_BACKEND\_URL) points to the backend base URL (e.g. `http://localhost:5000`).

---

## Important API endpoints (high level)

Routes are implemented in `backend/controllers/`. Check controllers for exact payloads and auth requirements.

**Auth**

* `POST /api/doctor/login`
* `POST /api/chamber/login`
* `POST /api/admin/login`

**Doctor / Chamber management**

* `POST /api/doctor_chamber/update` — update doctor assignment / room\_no
* `POST /api/doctor_chamber/remove` — remove doctor from chamber
* `POST /api/doctor_chamber/add` — assign doctor to chamber

**Appointments & prescriptions**

* `GET /api/appointments/:doctorId`
* `POST /api/appointments/book`
* `POST /api/prescriptions` — add prescription (doctor only)

Refer to `backend/controllers/adminController.js` and `backend/controllers/doctor_chamberController.js` for implementation details.

---
