# DARKSTAR TODO — Full-Stack CRUD

A responsive Todo application built for the Software Engineering Intern Practical Assessment. It uses React + Vite, Node.js + Express, and PostgreSQL.

## Features
- Create todos with a required title and optional description
- List todos from the REST API, with completed/pending filters
- Edit a todo title and description
- Mark todos complete or pending
- Delete todos
- PostgreSQL persistence, timestamps, input validation, and API error handling
- Responsive dark interface

## Project structure
```text
.
├── backend/
│   ├── src/db.js
│   ├── src/server.js
│   ├── src/routes/todos.js
│   ├── schema.sql
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/App.jsx
    ├── src/main.jsx
    ├── src/styles.css
    ├── index.html
    └── package.json
```

## Requirements
- Node.js 20 or newer
- PostgreSQL 14 or newer

## 1. Set up PostgreSQL
Create a database named `darkstar_todos`, then run `backend/schema.sql` against it. Example:
```bash
createdb darkstar_todos
psql -d darkstar_todos -f backend/schema.sql
```

## 2. Start the backend
```bash
cd backend
cp .env.example .env
```
Edit `.env` and set `DATABASE_URL` to your PostgreSQL connection string. Then:
```bash
npm install
npm run dev
```
The API runs at `http://localhost:5000` by default. Health check: `GET /api/health`.

## 3. Start the frontend
In a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the local URL printed by Vite (normally `http://localhost:5173`). The Vite development proxy forwards `/api` requests to the backend.

## Environment variables
Backend variables are documented in `backend/.env.example`. Never commit a real `.env` file or database password.

## REST API
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/todos` | Create a todo; returns 201 |
| GET | `/api/todos` | List todos; optional `?completed=true` or `?completed=false` |
| GET | `/api/todos/:id` | Retrieve one todo |
| PATCH | `/api/todos/:id` | Update `title`, `description`, and/or `is_completed` |
| DELETE | `/api/todos/:id` | Delete a todo; returns 204 |

Todo fields: `id`, `title`, `description`, `is_completed`, `created_at`, `updated_at`.

Example create request:
```json
{
  "title": "Prepare assessment demo",
  "description": "Test create, edit, complete, and delete."
}
```

## Notes
- The backend uses parameterized SQL queries to avoid SQL injection.
- `schema.sql` creates the table and an index for completion filtering.
- For deployment, provision a PostgreSQL database, set the backend environment variables, deploy the backend and frontend, and set `CORS_ORIGIN` to the deployed frontend URL.
- This repository contains source code and setup instructions; it does not include a live deployment or the required 3–5 minute screen recording. Those must be completed and verified before submission.

## Assessment checklist
- [x] React frontend and Express REST API
- [x] PostgreSQL schema matching the assessment fields
- [x] Create, view, edit, complete, and delete todos
- [x] `.env.example` and README setup instructions
- [ ] Install dependencies and run locally
- [ ] Verify against a running PostgreSQL instance
- [ ] Record a 3–5 minute app walkthrough and upload it to Google Drive
- [ ] Send the repository and recording link to the assessment contact
