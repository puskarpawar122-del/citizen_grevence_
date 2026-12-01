# Local installation (Windows PowerShell)

Use Python 3.11 and Node.js 20 or newer.

## Backend

From the project root:

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements-dev.txt
Copy-Item .env.example .env
python -m uvicorn app.main:app --reload --port 8000
```

Using `python -m uvicorn` ensures Uvicorn runs from the active virtual environment.

## Frontend

Open a second PowerShell window, change to the `frontend` folder, and run:

```powershell
npm install
npm run dev
```

Open http://localhost:5173. API documentation is at http://localhost:8000/docs.
