# QueryNest

A platform connecting college students with faculty for academic doubt resolution.

## Features
- Student/Faculty registration & login (JWT auth)
- Post academic questions (subject, title, description)
- Faculty can answer questions
- Mark questions as resolved
- Filter questions by status

## Tech Stack
- Frontend: React + Vite
- Backend: Node.js, Express
- Database: MongoDB (Mongoose)

## Setup

### Backend
```bash
cd backend
npm install
```
Create `backend/.env` (see `.env.example`), then:
```bash
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173` and backend on `http://localhost:5000`.
