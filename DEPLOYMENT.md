# Code pro — Deployment Guide (Separate Frontend & Backend)

## 1. Hosted MySQL Database
Create a MySQL database on **Railway**, **Aiven**, **TiDB Cloud**, or another host.
Tables (`users`, `submissions`, `user_activity`, `ai_coach_messages`) are auto-created when the backend connects.

## 2. Deploy Backend (Render / Railway)
- **Root Directory:** *(leave blank — repo root)*
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/health`
- **Environment Variables:**
  - `DATABASE_URL` *(or `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`)*
  - `DB_SSL` — set `true` if your MySQL provider requires SSL
  - `GEMINI_API_KEY` — your Gemini API key
  - `FRONTEND_URL` — your deployed frontend URL (e.g. `https://codepro.vercel.app`) for CORS
  - `EMAIL_USER` / `EMAIL_PASS` — optional, for Forgot Password OTP emails

Copy your deployed backend URL (e.g. `https://codepro-api.onrender.com`).

## 3. Deploy Frontend (Vercel / Netlify)
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:**
  - `VITE_API_URL` = `https://codepro-api.onrender.com` *(no trailing slash)*

After deploying the frontend, copy its URL and set it as `FRONTEND_URL` in the backend service, then redeploy the backend so CORS allows it.

## 4. Verify
1. Open `https://your-backend-url/health` → expect `{"status":"ok","database":"connected"}`.
2. Open your frontend URL, register/login, solve a problem, refresh, and test AI Coach.

## Local Development
- Backend: `npm start` (runs on `http://localhost:5001`)
- Frontend: `npm run dev` (runs on `http://localhost:5173`, connects to `http://localhost:5001` by default)
