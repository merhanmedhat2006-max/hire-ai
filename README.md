# Hire AI

[![Checks](https://github.com/merhanmedhat2006-max/hire-ai/actions/workflows/checks.yml/badge.svg)](https://github.com/merhanmedhat2006-max/hire-ai/actions/workflows/checks.yml)

Describe a role in Arabic, review the employee profile Gemini proposes, and decide whether to hire, pause or archive it. Hire AI brings the React dashboard and FastAPI service together in one repository.

> اكتب وصف الوظيفة بالعربي وراجع المسؤوليات والمهام والصلاحيات المقترحة قبل التوظيف. زر **اختبار التشغيل** يجرّب مسار الموظف محليًا من غير نشر محتوى أو إرسال رسائل.

## Try it locally

Use Python 3.11 and Node.js 24 with npm. Open two terminals in the repository root after cloning.

```sh
git clone https://github.com/merhanmedhat2006-max/hire-ai.git
cd hire-ai
```

**Terminal 1 · API** (Windows PowerShell)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe setup_local.py
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000
```

On macOS or Linux use `python3.11 -m venv .venv` and replace `.\.venv\Scripts\python.exe` with `.venv/bin/python`. The setup script creates a random JWT secret and preserves any existing `backend/.env`. SQLite tables are created on startup.

**Terminal 2 · Dashboard**

```sh
cd frontend
npm ci
npm run dev -- --port 5173 --strictPort
```

Open [the dashboard](http://localhost:5173), register an account and check [API health](http://localhost:8000/health). The [interactive API reference](http://localhost:8000/docs) lists requests and response schemas.

## Create your first employee

1. Set `GEMINI_API_KEY` in `backend/.env` and restart the API. Set `GEMINI_MODEL` to a model available to your account if needed. Only profile generation requires a key. The role description is sent to Google.
2. Select **إنشاء موظف AI** and try the following description.

   > محتاج محلل مبيعات يلخص الطلبات كل يوم ويجهز تقرير أسبوعي بأكثر المنتجات مبيعًا.

3. Review the proposed responsibilities, schedule and tools. Select **توظيف**, then **اختبار التشغيل** to exercise the local LangGraph workflow. Pause or archive the employee from the details page.

## Configuration and scope

| Setting | Where to change it |
| --- | --- |
| Database | `backend/.env` defaults to SQLite. For PostgreSQL, set `DATABASE_URL` to the connection URL of an existing database. |
| Frontend origin | Set `CORS_ORIGINS` in `backend/.env` as a JSON array of allowed origins. |
| API location | Set `VITE_API_BASE_URL` in `frontend/.env` if the API differs from `http://localhost:8000/api/v1`. Keep secrets on the server. |

This prototype uses **one shared workspace**. Signed-in users share employees, activity and dashboard totals. Use it with trusted teammates only. Task counts reflect scheduled items in employee profiles. The preview confirms the graph can receive a task. External accounts, background execution and automatic posting are unavailable.

## Development

- [Backend guide in Arabic](backend/README.md) covers FastAPI routes, services and examples. From `backend/`, run `python -m unittest discover -s tests -v` with the virtual environment active. Tests use a temporary SQLite database and simulate Gemini.
- [Frontend guide](frontend/README.md) covers the React and TypeScript client. From `frontend/`, run `npm run lint` and `npm run build`.

If you previously cloned Crew, update your remote with `git remote set-url origin https://github.com/merhanmedhat2006-max/hire-ai.git`. Move any local backend configuration to `backend/.env` and use a JWT secret of at least 32 characters. The former Tokenizer frontend now lives in `frontend/`.
