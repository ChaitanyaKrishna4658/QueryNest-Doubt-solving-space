# QueryNest

QueryNest is a full-stack web platform that connects college students with faculty for academic doubt resolution. Students can post subject-specific questions, receive an AI-generated explanation instantly, and get additional answers from faculty in one organized place.

## Features

- **Student & faculty authentication**: Register/login with JWT-based auth and role-based access (`student`, `faculty`).
- **Post academic questions**: Create questions with subject, title, and detailed description.
- **AI tutor answers**: Automatically generates a structured AI explanation when a question is posted; owners can regenerate or ask follow-up questions with conversation context.
- **Faculty answers**: Faculty can post and manage their own answers on open questions.
- **Question management**: Question owners can edit/delete their questions; owners or faculty can mark questions as resolved.
- **Browse & discover**: View recent questions, filter by status (open/resolved), search by keyword/subject, and view “My questions”.
- **Question detail view**: See question metadata, AI answer, follow-ups, and faculty responses in a single detail panel.

## Tech Stack

- **Frontend**: React 19, Vite, JavaScript, CSS
- **Backend**: Node.js, Express 5
- **Database**: MongoDB with Mongoose
- **Auth & Security**: JSON Web Tokens (`jsonwebtoken`), password hashing (`bcryptjs`), CORS
- **AI Integration**: Configurable LLM chat-completions API (OpenAI/Groq-compatible) via server-side `answerGenerator` service
- **Tooling**: Nodemon (dev server), oxlint (frontend lint), Vercel config for frontend build

## Application Architecture

QueryNest uses a client-server architecture:

```text
React (Vite) frontend  --->  Express REST API  --->  MongoDB
        |                           |
        |                           +--> AI Provider (chat completions API)
        |
        +--> JWT stored in browser (localStorage) for authenticated requests
```

- **Frontend (`frontend/`)**
  - `src/App.jsx`: app state, hash-based navigation, auth session bootstrap.
  - `src/api/client.js`: API wrapper (`/api/auth`, `/api/questions`) with JWT bearer token handling.
  - `src/pages/`: `Home`, `AuthPage`, `QuestionsPage` (listing, posting, detail, AI/faculty answers).
  - `src/components/`: shared `Navbar` and `Footer`.
- **Backend (`backend/`)**
  - `server.js`: Express app, middleware, route mounting, DB startup.
  - `routes/`: auth and question/answer route definitions.
  - `controllers/`: business logic for auth, questions, answers.
  - `middleware/auth.js`: JWT protection and role authorization.
  - `models/`: `User`, `Question` (with conversation history), `Answer` (faculty/auto).
  - `services/answerGenerator.js`: builds prompts, calls configured AI model, parses structured response.
- **Data flow (question + AI answer)**
  1. Student posts a question (`POST /api/questions`).
  2. Backend saves question, calls AI service to generate an answer.
  3. AI answer is stored as an `auto` answer and conversation history is updated.
  4. Frontend displays the question, AI explanation, and any faculty follow-up answers.

## Setup and Installation

### Prerequisites
- Node.js (v18+ recommended)
- npm
- MongoDB connection string (local or Atlas)
- An AI API key (OpenAI or Groq-compatible) for AI answers

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd QueryNest
```

### 2. Backend setup
```bash
cd backend
npm install
```

Create a `backend/.env` file (you can start from `.env.example`):

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_ORIGIN=http://localhost:5173

# AI (OpenAI or Groq-compatible)
AI_API_KEY=your_api_key
AI_MODEL=gpt-4o-mini
AI_API_URL=https://api.openai.com/v1/chat/completions
```

> Notes:
> - For Groq, use a Groq API key and Groq model/URL (the service auto-detects Groq keys/URLs).
> - If `AI_API_KEY` is missing, the app still runs but AI generation will return a configuration message/failure.

### 3. Frontend setup
```bash
cd ../frontend
npm install
```

(Optional) create `frontend/.env` if your backend is not on the default URL:
```env
VITE_API_URL=http://localhost:5000/api
```

## Run the Application

### Start the backend
```bash
cd backend
npm run dev
```
Backend runs on `http://localhost:5000` (default).

### Start the frontend
Open a new terminal:
```bash
cd frontend
npm run dev
```
Frontend runs on `http://localhost:5173` (Vite default).

### Production build (frontend)
```bash
cd frontend
npm run build
npm run preview
```

## Screenshots / Demo

### Short demo walkthrough
1. Open the app and create a **student** account from the Login page.
2. Click **Ask a question**, enter a subject/title/description, and submit.
3. View the generated **AI Tutor** explanation in the question detail panel.
4. Ask a follow-up to refine the AI answer (conversation context is preserved).
5. Log in as a **faculty** user to post a faculty answer and mark the question as resolved.

### Screenshots
Add screenshots to a `docs/screenshots/` folder and reference them here, for example:

```md
![Home Page](docs/screenshots/home.png)
![Questions Board](docs/screenshots/questions.png)
![AI Answer & Follow-up](docs/screenshots/ai-answer.png)
```

## AI Development Experience (Code0)

I used **Code0** as an AI coding assistant during development to speed up implementation, debugging, and documentation while keeping control over the final code.

### How I used Code0
- Explored the codebase and understood the frontend/backend flow before making changes.
- Generated and refined feature logic, then manually reviewed and tested behavior.
- Used it to debug API/UI issues and improve code structure and readability.
- Used it to draft and update project documentation (including this README).

### Specific tasks where I used Code0 (examples)
1. **Built the question posting + detail flow**: Used Code0 to help design the React `QuestionsPage` state/handlers for listing questions, selecting a question, and loading question details from the Express API.
2. **Implemented AI answer generation on the backend**: Used Code0 to draft the `answerGenerator` service (prompt construction, provider config for OpenAI/Groq, response parsing, and fallback model handling) and connect it to the question controller.
3. **Added follow-up AI conversation support**: Used Code0 to implement conversation history storage in the `Question` model and wire follow-up requests so regenerated AI answers consider prior context.
4. **Debugged auth and protected API requests**: Used Code0 to trace JWT bearer-token handling in the frontend API client and verify backend `protect/authorize` middleware behavior for role-based actions (student vs faculty).
5. **Updated project documentation**: Used Code0 to analyze the repository structure and generate a clear README with setup steps, architecture, and run instructions.

## API Overview (Main Endpoints)

- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Current user (protected)
- `GET /api/questions` - List/search/filter questions
- `POST /api/questions` - Create question (protected)
- `GET /api/questions/:id` - Question details + answers
- `POST /api/questions/:id/auto-answer` - Generate/regenerate AI answer (protected)
- `POST /api/questions/:id/answers` - Add faculty answer (faculty only)
- `PATCH /api/questions/:id/resolve` - Mark resolved (owner/faculty)

## License

This project is for academic/learning purposes. Add a license file if you plan to distribute it.
