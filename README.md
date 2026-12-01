# Meridian Course & Student Management System

Full-stack Course & Student Management System built with **Express**, **MongoDB / Mongoose**, **JWT + bcryptjs**, and **React + Tailwind CSS**.

## Core Features

- **JWT Authentication (`/api/auth`)**:
  - `POST /api/auth/register` — Student registration with bcrypt password hashing and JWT issuance.
  - `POST /api/auth/login` — Email & password verification with JWT token response.
  - `POST /api/auth/claim-admin` — One-time first-run Admin bootstrap (or configure `ADMIN_EMAIL` + `ADMIN_PASSCODE` in environment variables).
  - `GET /api/auth/me` — Authenticated user profile (`Authorization: Bearer <token>`).
- **Student Records CRUD (`/api/students` — JWT Admin Protected)**:
  - `GET /api/students` — List, search, and filter student records.
  - `POST /api/students` — Add a new student record.
  - `GET /api/students/:id` — Fetch a single student record.
  - `PUT /api/students/:id` — Update student details, semester, GPA, or enrollment status.
  - `DELETE /api/students/:id` — Delete a student record.
- **Course Catalog CRUD (`/api/courses`)**:
  - `GET /api/courses` & `GET /api/courses/:id` — Public catalog & syllabus lookup.
  - `POST /api/courses`, `PUT /api/courses/:id`, `DELETE /api/courses/:id` — Admin-protected course management.
- **Enrollments (`/api/enrollments`)**:
  - `POST /api/enrollments` — Student enrollment (unique per student + course).
  - `GET /api/enrollments` — Student views own enrollments; Admin views all enrollments.
  - `DELETE /api/enrollments/:id` — Student cancels an active enrollment.
  - `PATCH /api/enrollments/:id/status` — Admin updates enrollment status (`enrolled`, `completed`, `cancelled`).

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in `MONGO_URI` (optional; runs with an in-memory store if omitted) and `JWT_SECRET`.
3. Start development server:
   ```bash
   npm run dev
   ```

## Pushing to GitHub & Deploying to Render

1. Initialize and push to your GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Course & Student Management System"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. On [Render](https://render.com), click **New +** -> **Blueprint** (using `render.yaml`) or **Web Service**, connect your GitHub repository, and set your environment variables (`MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSCODE`, `APP_URL`).
3. Build Command: `npm install && npm run build`
4. Start Command: `npm start`
