# ClubOps AI

> **Your AI Operating System for College Events**  
> Plan. Coordinate. Predict. Execute.

ClubOps AI is a full-stack, AI-powered event management platform built for college clubs, university tech fests, hackathons, and student-run conferences. It uses **React 18 + TypeScript + Vite**, **Express + TypeScript**, **MongoDB (Mongoose)**, and **Clerk Authentication** (Google OAuth + Email/Password).

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Complete Setup From Scratch](#complete-setup-from-scratch)
- [Environment Variables](#environment-variables)
- [Database & Seed Data](#database--seed-data)
- [Authentication (Clerk + Google OAuth + Email/Password)](#authentication-clerk--google-oauth--emailpassword)
- [API Reference & Full CRUD](#api-reference--full-crud)
- [Frontend Routes](#frontend-routes)
- [Demo Credentials](#demo-credentials)
- [Deploying to Vercel](#deploying-to-vercel)

---

## Features

| Feature | Description |
|---|---|
| **Clerk Auth (Google + Email/Password)** | Protected dashboard routes with Google OAuth & Email/Password via Clerk (`@clerk/clerk-react` + `@clerk/backend`), plus local demo fallback when using test placeholder keys |
| **Event Mission Control** | Live dashboard with Health Score, critical bottlenecks, volunteer load, and upcoming milestones |
| **Event Digital Twin** | Interactive React Flow topological graph mapping tasks, teams, dependencies, and critical paths |
| **Tasks & Roadmap** | Full CRUD across Kanban, List, and Timeline views with dependencies and volunteer assignments |
| **AI War Room** | Crisis triage for blocked/critical tasks, overloaded volunteers, and 1-click actions |
| **What-If Simulator** | Simulates venue delays, sponsor drops, or volunteer shortages without mutating live data |
| **Meeting Intelligence** | Parses meeting transcripts, extracts action items & decisions, and converts items into tasks |
| **Smart Volunteer Matching** | Full CRUD volunteer roster + skill/workload matching |
| **Predictive Risk Radar** | Full CRUD risk register with automated bottleneck detection |
| **Club Brain (RAG)** | Document repository (`PDF`/`DOCX`/`TXT`) and Q&A over past budgets and post-mortems |
| **Multi-Channel Announcements** | Full CRUD and AI copy for WhatsApp, Email, Instagram, and campus notices |
| **MongoDB Admin DB Console** | Built-in HTML console at `http://localhost:5001/` with stats and table CRUD |

---

## Tech Stack

### Frontend
- React 18 + TypeScript + Vite (`http://localhost:3000`)
- Tailwind CSS
- React Router v6 (`/login`, `/signup`, `/auth`, `/sso-callback`, protected dashboard routes)
- Clerk (`@clerk/clerk-react`)
- `@xyflow/react` (React Flow Digital Twin), Recharts, Framer Motion, Lucide React

### Backend
- Node.js + Express.js + TypeScript (`tsx` dev runtime on `http://localhost:5001`)
- MongoDB + Mongoose (`mongodb://127.0.0.1:27017/nivas`, 23 collections)
- Auth: Clerk (`@clerk/backend`), JWT (`jsonwebtoken`), `bcryptjs`
- AI: Google Gemini (`@google/generative-ai`)
- Real-time: WebSocket (`ws` on `ws://localhost:5001/ws`)
- Cache: Redis (with automatic in-memory fallback)

---

## Project Structure

```
clubops-ai-main/
├── backend/
│   ├── .env                     # Backend environment configuration (included in this private repo)
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── config/env.ts        # Environment loader
│       ├── db/
│       │   ├── mongodb.ts       # Mongoose connection & ping
│       │   └── prisma.ts        # Mongoose-backed data & relation layer
│       ├── models/index.ts      # 23 Mongoose schemas & models
│       ├── middleware/auth.ts   # JWT + Clerk session verification
│       ├── modules/             # auth, clubs, events, tasks, volunteers, meetings,
│       │                        # risks, decisions, documents, announcements,
│       │                        # notifications, analytics, ai, admin, whatsapp
│       ├── realtime/socket.ts   # WebSocket hub
│       ├── seed/seed.ts         # Rich TechFest 2026 MongoDB seed
│       └── server.ts            # Express entry point
├── frontend/
│   ├── .env                     # Frontend Clerk & API env configuration (included in this private repo)
│   ├── package.json
│   ├── vite.config.ts           # Port 3000 + /api & /ws proxy to 127.0.0.1:5001
│   └── src/
│       ├── components/          # Layout, Auth (ClerkAuthBox), Copilot, Modals
│       ├── context/             # AuthContext, EventContext, ThemeContext
│       ├── lib/clerk.ts         # Clerk publishable key validation
│       ├── pages/               # 14 pages including AuthPage & SsoCallbackPage
│       └── services/api.ts      # Typed REST client
└── .gitignore
```

---

## Complete Setup From Scratch

### 1. Prerequisites

Install the following on your machine:
- **Node.js** `v18+` (recommended `v20+`) and **npm**
- **MongoDB Community Server** (`v7+` or `v8+`) running locally on `127.0.0.1:27017` (or a MongoDB Atlas URI)
- **Git**

#### Start MongoDB Locally

**macOS (Homebrew):**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Ubuntu / Debian:**
```bash
sudo systemctl start mongod
sudo systemctl enable mongod
```

**Windows:**
Start the `MongoDB` service from Services (`services.msc`) or run `mongod`.

Verify MongoDB is listening on `127.0.0.1:27017`.

### 2. Clone the Repository

```bash
git clone <your-private-repo-url>
cd clubops-ai-main
```

### 3. Verify Environment Files

Both `backend/.env` and `frontend/.env` are included in this private repository and preconfigured for localhost (`PORT=5001`, `MONGODB_URI=mongodb://127.0.0.1:27017/nivas`, `FRONTEND_URL=http://localhost:3000`).

> **Note:** Port `5001` is used for the backend API (with Vite proxying `/api` and `/ws` from `3000` -> `5001`) because macOS ControlCenter / AirPlay Receiver occupies port `5000`.

### 4. Install Dependencies

```bash
# Backend dependencies
cd backend
npm install

# Frontend dependencies
cd ../frontend
npm install
```

*(If `registry.npmjs.org` times out on your network, pass `--registry=https://registry.yarnpkg.com`.)*

### 5. Seed MongoDB With Full Demo Data

From `backend/`:

```bash
cd backend
npm run seed
```

This connects to `MONGODB_URI` (`mongodb://127.0.0.1:27017/nivas`), resets collections cleanly, and seeds **TechFest 2026** with:
- 1 Organizer user (`alex.rivera@techclub.org`)
- 1 Club (`Tech Innovators Club`, Join Code: `TECH-2026`)
- 6 Teams (`Core Leadership`, `Technical & Platform`, `Logistics & Venue`, `Sponsorship & Finance`, `Marketing & Media`, `Hospitality & Volunteers`)
- 14 Tasks with 12 dependency edges (populates Digital Twin, Kanban, List, Timeline, War Room)
- 12 Volunteers with skill records and workload metrics
- 6 Risks with mitigation plans
- 2 Meetings with 5 action items + 4 Decisions
- 5 Club Brain Documents with chunks
- 5 Multi-channel Announcements + 4 Notifications + 6 EventMetric snapshots

### 6. Start Backend and Frontend Servers

Open two terminals:

**Terminal 1 — Backend (`http://localhost:5001`):**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend (`http://localhost:3000`):**
```bash
cd frontend
npm run dev
```

### 7. Open the App

- **Landing Page:** http://localhost:3000/
- **Login (Clerk Google + Email/Password):** http://localhost:3000/login
- **Sign Up:** http://localhost:3000/signup
- **Mission Control:** http://localhost:3000/mission-control
- **Backend DB Console:** http://localhost:5001/
- **Backend Health Check:** http://localhost:5001/health

---

## Environment Variables

### `backend/.env`

| Variable | Default / Current | Description |
|---|---|---|
| `PORT` | `5001` | Backend Express & WebSocket port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/nivas` | MongoDB connection string |
| `AUTH_SECRET` | `demo-secret-key-hostelizer-2026-testing-purpose-only` | Auth secret |
| `JWT_SECRET` | `super-secret-jwt-key-hostelizer-dev` | JWT signing secret |
| `JWT_EXPIRES_IN` | `7d` | JWT token expiry |
| `ADMIN_INVITE_KEY` | `superadmin2026` | Optional invite key for `ADMIN` role elevation |
| `CLERK_SECRET_KEY` | `sk_test_demo_clerk_key_for_testing_only` | Clerk Backend secret key |
| `CLERK_PUBLISHABLE_KEY` | `pk_test_demo_clerk_key_for_testing_only` | Clerk Publishable key |
| `GOOGLE_CLIENT_ID` | `demo-google-client-id-for-testing` | Google OAuth Client ID |
| `FRONTEND_URL` | `http://localhost:3000` | Frontend origin |
| `API_URL` | `http://localhost:5001` | Backend API base URL |
| `AI_SERVICE_URL` | `http://localhost:8000` | Optional external AI service URL |
| `GEMINI_API_KEY` | `your_gemini_api_key` | Google Gemini API key for AI Copilot/RAG |
| `REDIS_URL` | `redis://localhost:6379` | Optional Redis URL (falls back to in-memory) |
| `UPLOAD_DIR` | `./uploads` | Uploaded documents directory |
| `FILE_SIGNING_SECRET` | `demo-file-signing-secret` | File signing secret |
| `TWILIO_*` / `CLOUDINARY_*` | Optional | Optional SMS OTP & media storage |

### `frontend/.env`

| Variable | Description |
|---|---|
| `VITE_API_URL` / `NEXT_PUBLIC_API_URL` | Backend API URL (`http://localhost:5001`) |
| `VITE_CLERK_PUBLISHABLE_KEY` / `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk Publishable Key |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/auth?mode=login` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/auth` |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL` | `/mission-control` |
| `VITE_GOOGLE_CLIENT_ID` / `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth Client ID |

---

## Authentication (Clerk + Google OAuth + Email/Password)

1. **Protected Routes:** All app routes (`/mission-control`, `/digital-twin`, `/tasks`, `/war-room`, `/simulator`, `/meetings`, `/volunteers`, `/risks`, `/brain`, `/announcements`, `/analytics`) require an authenticated session and redirect to `/login` when signed out.
2. **With Demo Keys (Works Out-of-the-Box on Localhost):**
   - Clicking **Continue with Google (Clerk OAuth)** opens the Google OAuth account-chooser modal and signs in / provisions the user in MongoDB via `POST /api/auth/clerk/demo`.
   - Signing in or signing up with **Email & Password** authenticates against MongoDB (`users` collection) and supports optional `ADMIN_INVITE_KEY=superadmin2026`.
3. **With Live Clerk Keys (`clerk.com`):**
   - Replace `CLERK_PUBLISHABLE_KEY`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, and `CLERK_SECRET_KEY` with real `pk_test_...` / `sk_test_...` keys from Clerk Dashboard (and enable Google OAuth in Clerk).
   - The app automatically switches to `@clerk/clerk-react` (`<ClerkProvider>`, `useSignIn`, `useSignUp`, `/sso-callback`) and verifies Clerk JWTs on the backend via `@clerk/backend` (`POST /api/auth/clerk/sync`).

---

## API Reference & Full CRUD

All routes are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`.

- **Auth (`/api/auth`):** `POST /register`, `POST /login`, `POST /verify-otp`, `POST /send-email-otp`, `POST /clerk/sync`, `POST /clerk/demo`, `GET /clerk/config`, `GET /me`
- **Clubs (`/api/clubs`):** `POST /`, `GET /my`, `GET /:id`, `PATCH /:id`, `DELETE /:id`, `POST /join`
- **Events (`/api/events`):** `POST /`, `GET /?clubId=`, `GET /:id`, `PATCH /:id`, `PUT /:id`, `DELETE /:id`, `GET /:id/health`
- **Tasks (`/api/tasks`):** `GET /?eventId=`, `POST /`, `PATCH /:id`, `DELETE /:id`, `POST /:id/assign`, `POST /:id/dependency`, `DELETE /:id/dependency/:dependsOnTaskId`
- **Volunteers (`/api/volunteers`):** `GET /?clubId=`, `POST /`, `PUT /:id`, `PATCH /:id`, `DELETE /:id`, `GET /match/:taskId`
- **Meetings (`/api/meetings`):** `POST /`, `POST /process`, `GET /?eventId=`, `GET /:id`, `PATCH /:id`, `DELETE /:id`, `POST /convert-item`, `POST /:id/convert-all`, `POST /:id/execute-all-actions`
- **Risks (`/api/risks`):** `GET /?eventId=`, `POST /`, `PATCH /:id`, `PATCH /:id/status`, `DELETE /:id`, `POST /analyze`
- **Decisions (`/api/decisions`):** `GET /?eventId=`, `POST /`, `PATCH /:id`, `DELETE /:id`
- **Documents (`/api/documents`):** `POST /upload`, `GET /?clubId=`, `PATCH /:id`, `DELETE /:id`
- **Announcements (`/api/announcements`):** `GET /?eventId=`, `POST /`, `PATCH /:id`, `DELETE /:id`
- **Notifications (`/api/notifications`):** `GET /`, `PATCH /:id/read`, `POST /mark-all-read`, `DELETE /:id`
- **Admin DB CRUD (`/api/admin/db`):** `GET /stats`, `GET /table/:tableName`, `POST /create/:tableName`, `PATCH /update/:tableName/:id`, `DELETE /delete/:tableName/:id`
- **AI & Analytics:** `POST /api/ai/copilot`, `POST /api/ai/action`, `POST /api/ai/what-if`, `POST /api/ai/announcement`, `POST /api/ai/brain`, `GET /api/analytics/:eventId`, `GET /api/analytics/:eventId/report`

---

## Frontend Routes

| Route | Description |
|---|---|
| `/` | Public landing page |
| `/login` | Clerk Sign In (Google OAuth + Email/Password) |
| `/signup` | Onboarding & Sign Up |
| `/auth` | Unified auth & club/event onboarding |
| `/sso-callback` | Clerk Google OAuth redirect callback |
| `/mission-control` | Live event overview & health score |
| `/digital-twin` | Interactive React Flow task & dependency graph |
| `/tasks` | Kanban, List, and Timeline task board |
| `/war-room` | Crisis triage & urgent bottlenecks |
| `/simulator` | What-If scenario simulator |
| `/meetings` | Meeting transcript AI parser & decision tracker |
| `/volunteers` | Volunteer roster & smart skill matching |
| `/risks` | Risk Radar & automated mitigation |
| `/brain` | Club Brain document archive & RAG Q&A |
| `/announcements` | Multi-channel announcement generator & WhatsApp dispatch |
| `/analytics` | Charts, burndown, and post-event report |

---

## Demo Credentials

After running `npm run seed` in `backend/`:

| Field | Value |
|---|---|
| **Email** | `alex.rivera@techclub.org` |
| **Password** | `password123` |
| **Club Join Code** | `TECH-2026` |
| **Admin Invite Key** | `superadmin2026` |

---

## Deploying to Vercel

1. **Database:** Replace `MONGODB_URI` with a cloud MongoDB Atlas connection string (`mongodb+srv://...`), since Vercel serverless functions cannot reach `127.0.0.1:27017`.
2. **Clerk Keys:** Set real `CLERK_PUBLISHABLE_KEY`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, and `CLERK_SECRET_KEY` from [clerk.com](https://clerk.com) in your Vercel Project Environment Variables.
3. **Authenticate & Deploy:**
   ```bash
   vercel login
   cd frontend
   vercel --prod
   ```
   *(Point `VITE_API_URL` / rewrites to your deployed backend API URL.)*
