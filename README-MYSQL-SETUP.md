# StudyAI — MySQL Edition (XAMPP Setup Guide)

This project has been fully migrated from **Supabase (PostgreSQL)** to **MySQL**, compatible with XAMPP.

---

## What Changed

| Before (Supabase) | After (MySQL) |
|---|---|
| `@supabase/supabase-js` | `mysql2` |
| Supabase Auth (magic links / OAuth) | Custom JWT Auth (bcrypt + cookies) |
| Supabase Realtime subscriptions | Manual polling / server actions |
| Supabase Row Level Security | Session-based user_id checks in queries |
| `.env` with `SUPABASE_URL` / `SUPABASE_ANON_KEY` | `.env.local` with `DB_HOST`, `DB_USER`, etc. |

---

## Prerequisites

- [XAMPP](https://www.apachefriends.org/) installed and running
- Node.js 18+ installed
- phpMyAdmin accessible at `http://localhost/phpmyadmin`

---

## Step 1 — Set Up the MySQL Database

1. Open **phpMyAdmin** → `http://localhost/phpmyadmin`
2. Click **Import** in the top menu
3. Choose the file: `database/schema.sql`
4. Click **Go** to run it

This creates the `studyai` database with all tables and a default admin account:
- **Username:** `admin`
- **Password:** `admin123`

---

## Step 2 — Configure Environment

Copy `.env.local` and fill in your values:

```env
# MySQL (XAMPP defaults — usually no password needed)
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=studyai

# JWT Secret — CHANGE THIS to a long random string
JWT_SECRET=your-very-long-random-secret-key-here

# OpenAI API Key (for AI features)
OPENAI_API_KEY=sk-...

# Razorpay (optional, for payments)
RAZORPAY_KEY_ID=rzp_...
RAZORPAY_KEY_SECRET=...
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_...
```

> **Note:** If your XAMPP MySQL has a password, add it to `DB_PASSWORD`.

---

## Step 3 — Install Dependencies & Run

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Default Accounts

| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `admin123` |

Students register at `/register`.

---

## Authentication Flow

| Route | Description |
|---|---|
| `POST /api/auth/register` | Create new student account |
| `POST /api/auth/login` | Login (returns JWT cookie) |
| `POST /api/auth/logout` | Clear session cookie |
| `GET /api/auth/me` | Get current user profile |

Sessions are stored as **HTTP-only JWT cookies** (24-hour expiry). The middleware (`middleware.ts`) reads and validates the JWT on every request.

---

## Project Structure (Key Files)

```
lib/
  mysql/db.ts          ← MySQL connection pool + query helpers
  auth/session.ts      ← JWT sign/verify + cookie management
  actions/database.ts  ← All database actions (server actions)
  actions/admin.ts     ← Re-exports from database.ts

app/api/auth/
  login/route.ts       ← POST: username + password → JWT cookie
  register/route.ts    ← POST: create user + default subscription
  logout/route.ts      ← POST: clear cookie
  me/route.ts          ← GET: current user

app/api/
  preferences/route.ts ← GET/PATCH student preferences
  subscription/route.ts← GET current subscription
  onboarding/route.ts  ← POST: save onboarding data

database/
  schema.sql           ← Full MySQL schema (import into phpMyAdmin)
```

---

## Database Tables

| Table | Purpose |
|---|---|
| `profiles` | User accounts (email, password_hash, role) |
| `subscriptions` | Free/Pro subscription records |
| `subjects` | Student subjects with exam dates |
| `topics` | Topics within each subject |
| `study_plans` | AI-generated or manual study plans |
| `study_tasks` | Individual scheduled tasks |
| `progress_logs` | Study session activity log |
| `student_preferences` | Time preferences, session length |
| `ai_generation_logs` | AI feature usage tracking |
| `announcements` | Admin announcements |
| `support_tickets` | Student support requests |

---

## Troubleshooting

**`Error: connect ECONNREFUSED 127.0.0.1:3306`**
→ Make sure XAMPP MySQL is running. Open XAMPP Control Panel and click **Start** next to MySQL.

**`Access denied for user 'root'@'localhost'`**
→ Your MySQL has a password. Update `DB_PASSWORD` in `.env.local`.

**`Table 'studyai.profiles' doesn't exist`**
→ You haven't imported the schema. Follow Step 1 again.

**Login says "Invalid username or password"**
→ Make sure you imported `schema.sql` which creates the default admin. Or register a new account at `/register`.

**JWT errors / infinite redirects**
→ Make sure `JWT_SECRET` is set in `.env.local` and restart the dev server after changing it.
