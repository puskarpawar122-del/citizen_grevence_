# Integrated Patch Instructions

This ZIP is a consolidated project tree, not a sequence of overlay patches. Extract it to a new folder and work from that folder. Keep your old folder as a backup. Do not copy individual files from several old patch ZIPs over one another.

## Backend (Windows PowerShell)

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

If port 8000 is already in use, stop the old backend in its original terminal with Ctrl+C before starting this one.

## Frontend (second PowerShell window)

```powershell
cd frontend
npm.cmd install
npm.cmd run build
npm.cmd run dev
```

Open `http://localhost:5173`; API docs are at `http://127.0.0.1:8000/docs`.

## Environment

Copy `.env.example` to `.env` and use development-only settings locally. Never deploy demo credentials or the development secret. Production requires a unique random `APP_SECRET_KEY`, PostgreSQL `DATABASE_URL`, exact frontend `CORS_ORIGINS`, HTTPS, and all security controls described in `INTEGRATED-QUALITY-REVIEW.md`.
