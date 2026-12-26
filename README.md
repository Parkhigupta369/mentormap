# MentorMap

A full-stack mentorship platform connecting students with experienced mentors for personalized guidance, skill matching, and real-time-style messaging.

## Features

- **Authentication & Authorization**
  - Email/password registration with email verification tokens (via Mailjet)
  - Resend verification email support & scheduled cleanup for unverified accounts (`node-cron`)
  - Google OAuth 2.0 login for both students and mentors (`passport-google-oauth20`)
  - JWT-based authentication stored in HTTP-only cookies
  - Role-based access control (`student`, `mentor`, `admin`)
- **Student & Mentor Profiles**
  - Create and update profiles with bio, interests (students), and skills/experience (mentors)
  - Browse, search, and match students with mentors
- **Messaging**
  - Send and view 1-on-1 conversations between students and mentors
  - Unread message count tracking and mark-as-read support
  - Delete conversation history
- **Admin Dashboard**
  - Dashboard statistics overview
  - Manage students and mentors (update, delete, bulk delete)
  - Trigger manual cleanup of unverified accounts

## Tech Stack

- **Frontend:** React 19, Vite 7, React Router 7, Zustand, Axios, React Icons
- **Backend:** Node.js, Express 5, MongoDB with Mongoose, Passport (Google OAuth 2.0), JWT, bcrypt, Mailjet, node-cron

## Project Structure

```text
mentormap/
├── backend/
│   ├── src/
│   │   ├── config/        # Database connection & Passport Google OAuth setup
│   │   ├── controllers/   # Request handlers (student, mentor, message, admin)
│   │   ├── middleware/    # Auth & role authorization middleware
│   │   ├── models/        # Mongoose data access helpers
│   │   ├── routes/        # Express route definitions
│   │   ├── schema/        # Mongoose schemas
│   │   ├── services/      # Business logic, Mailjet email & cleanup jobs
│   │   └── utils/         # Token & validation helpers
│   ├── createAdmin.js     # Script to seed a super admin from env vars
│   ├── server.js          # Express entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/    # Navbar, Footer, ProtectedRoute
│   │   ├── pages/         # Landing, Auth, Dashboards, Profile, Chat, VerifyEmail
│   │   ├── services/      # Axios API client
│   │   └── store/         # Zustand stores
│   ├── .env.example
│   ├── vercel.json        # SPA routing config for Vercel
│   └── package.json
└── COMPLETE_AUTH_FLOW_GUIDE.md
```

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- MongoDB Atlas (or local MongoDB instance)
- Google Cloud OAuth 2.0 credentials (for Google sign-in)
- Mailjet account & verified sender email (for verification and welcome emails)

### 1. Clone the repository

```bash
git clone https://github.com/Parkhigupta369/mentormap.git
cd mentormap
```

### 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Update `backend/.env` with your own credentials (see [Environment Variables](#environment-variables)).

Start the backend server:

```bash
npm run dev
```

*(Optional)* Create a super admin account after configuring `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `backend/.env`:

```bash
node createAdmin.js
```

### 3. Frontend setup

```bash
cd ../frontend
npm install
cp .env.example .env
```

Start the development server:

```bash
npm run dev
```

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
| --- | --- |
| `PORT` | Server port (default: `5000`) |
| `NODE_ENV` | `development` or `production` |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key used to sign JWT tokens |
| `JWT_EXPIRES_IN` | JWT expiration (e.g. `7d`) |
| `MAILJET_API_KEY` | Mailjet API key |
| `MAILJET_SECRET_KEY` | Mailjet secret key |
| `MAILJET_SENDER_EMAIL` | Verified sender email address in Mailjet |
| `MAILJET_SENDER_NAME` | Display name for outgoing emails (default: `MentorMap`) |
| `GOOGLE_CLIENT_ID` | Google OAuth 2.0 client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth 2.0 client secret |
| `BACKEND_URL` | Backend base URL (e.g. `http://localhost:5000`) |
| `FRONTEND_URL` | Frontend base URL (e.g. `http://localhost:5173`) |
| `ADMIN_NAME` | *(Optional)* Name for `createAdmin.js` |
| `ADMIN_EMAIL` | *(Optional)* Email for `createAdmin.js` |
| `ADMIN_PASSWORD` | *(Optional)* Password for `createAdmin.js` |

### Frontend (`frontend/.env`)

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Backend API base URL without trailing `/api` (e.g. `http://localhost:5000`) |

## API Endpoints

### Students (`/api/students`)
- `POST /register` – Register a new student
- `POST /login` – Student login
- `POST /logout` – Student logout
- `GET /check-session` – Verify active session (protected)
- `GET /auth/google` – Start Google OAuth login
- `GET /auth/google/callback` – Google OAuth callback
- `GET /verify-email` – Verify email address via token
- `POST /resend-verification` – Resend verification email
- `GET /` – List all students (mentor only)
- `GET /search` – Search students
- `POST /matching` – Get matching students (protected)
- `GET /profile` – Get logged-in student profile (student only)
- `GET /:id` – Get student by ID
- `PUT /update` – Update student profile (student only)

### Mentors (`/api/mentors`)
- `POST /register` – Register a new mentor
- `POST /login` – Mentor login
- `POST /logout` – Mentor logout
- `GET /check-session` – Verify active session (protected)
- `GET /auth/google` – Start Google OAuth login
- `GET /auth/google/callback` – Google OAuth callback
- `GET /verify-email` – Verify email address via token
- `POST /resend-verification` – Resend verification email
- `GET /` – List all mentors
- `GET /search` – Search mentors
- `POST /matching` – Get matching mentors
- `GET /profile` – Get logged-in mentor profile (mentor only)
- `GET /:id` – Get mentor by ID
- `PUT /update` – Update mentor profile (mentor only)
- `GET /dashboard` – Mentor dashboard welcome route (mentor only)

### Messages (`/api/messages`)
- `POST /send` – Send a message (protected)
- `GET /conversation/:userId` – Fetch conversation with a user (protected)
- `PUT /read/:userId` – Mark messages from a user as read (protected)
- `GET /unread` – Get unread message count (protected)
- `DELETE /conversation/:userId` – Delete conversation with a user (protected)

### Admin (`/api/admin`)
- `POST /login` – Admin login
- `POST /logout` – Admin logout
- `GET /dashboard/stats` – Dashboard statistics (admin only)
- `POST /cleanup-unverified` – Remove unverified accounts (admin only)
- `GET /students` – List students (admin only)
- `PUT /students/:id` – Update a student (admin only)
- `DELETE /students/:id` – Delete a student (admin only)
- `DELETE /students/bulk-delete` – Bulk delete students (admin only)
- `GET /mentors` – List mentors (admin only)
- `PUT /mentors/:id` – Update a mentor (admin only)
- `DELETE /mentors/:id` – Delete a mentor (admin only)
- `DELETE /mentors/bulk-delete` – Bulk delete mentors (admin only)

## Deployment Notes

- **Frontend (Vercel):** Set `VITE_API_URL` to your deployed backend URL. `frontend/vercel.json` is included for SPA client-side routing.
- **Backend (Render or similar):** Set `NODE_ENV=production` along with all backend environment variables listed above. Update your Google OAuth authorized redirect URIs to match:
  - `<BACKEND_URL>/api/students/auth/google/callback`
  - `<BACKEND_URL>/api/mentors/auth/google/callback`

## Additional Documentation

See [COMPLETE_AUTH_FLOW_GUIDE.md](./COMPLETE_AUTH_FLOW_GUIDE.md) for a walkthrough of registration, email verification, JWT sessions, and Google OAuth.
