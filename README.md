# Peblo Notes
### Collaborative AI-Powered Notes Workspace

> A full-stack MERN application built for the Peblo Full Stack Developer Challenge. A lightweight, production-grade notes workspace with JWT authentication, real-time auto-save, AI-powered insights, full-text search, public note sharing, and a productivity dashboard.

---

## Table of Contents

- [Features](#features)
- [Architecture Overview](#architecture-overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [AI Integration](#ai-integration)
- [Database Schema](#database-schema)
- [Design Decisions](#design-decisions)
- [Sample Outputs](#sample-outputs)
- [Demo Video](#demo-video)

---

## Features

| Feature | Details |
|---|---|
| 🔐 Authentication | JWT-based signup, login, persistent sessions |
| 📝 Notes Workspace | Create, edit, organise with tags and categories |
| 💾 Auto-Save | 1-second debounce auto-save with live status indicator |
| ✨ AI Insights | Summary, action items, and title suggestions via LLM |
| 🔍 Search & Filter | Full-text search, multi-tag filtering, category filtering, sort |
| 🔗 Public Sharing | Shareable links accessible without login |
| 📊 Dashboard | Weekly activity chart, top tags, recent notes, AI usage stats |
| 📦 Archiving | Archive and unarchive notes without deletion |

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    React Frontend (Vite)                 │
│  AuthContext → Axios Instance → Pages → Components      │
└────────────────────────┬────────────────────────────────┘
                         │ HTTP (REST API)
                         ▼
┌─────────────────────────────────────────────────────────┐
│               Express.js Backend (Node.js)              │
│                                                         │
│  Routes → Middleware (JWT) → Controllers → Services     │
│                    │                  │                 │
│             MongoDB (Mongoose)    AI Service            │
│                                  (OpenAI-compatible)    │
└─────────────────────────────────────────────────────────┘
```

The frontend is a React SPA (Vite) that communicates with the Express backend via a REST API. All protected routes require a JWT Bearer token. The AI service is isolated in its own module and called only on explicit user action. MongoDB stores users and notes, with text indexes enabling efficient full-text search.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router v6, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| AI Provider | OpenAI-compatible API (gpt-4o-mini via proxy) |
| Notifications | react-hot-toast |
| Date Utilities | date-fns |
| Icons | lucide-react |

---

## Project Structure

```
peblo-notes/
├── client/                          # React frontend (Vite)
│   ├── src/
│   │   ├── api/
│   │   │   ├── axios.js             # Axios instance with interceptors
│   │   │   └── notes.js             # All API call functions
│   │   ├── components/
│   │   │   ├── notes/
│   │   │   │   ├── NoteCard.jsx     # Note card with three-dot menu
│   │   │   │   ├── TagInput.jsx     # Tag pill input component
│   │   │   │   └── AIInsightsPanel.jsx
│   │   │   └── shared/
│   │   │       ├── Navbar.jsx
│   │   │       └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx      # Auth state, login/logout
│   │   ├── hooks/
│   │   │   ├── useAutoSave.js       # Debounced auto-save hook
│   │   │   └── useDebounce.js
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── SignupPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── NotesPage.jsx
│   │   │   ├── NoteEditorPage.jsx
│   │   │   ├── PublicNotePage.jsx
│   │   │   └── NotFoundPage.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── vite.config.js
│
├── server/                          # Node.js + Express backend
│   ├── config/
│   │   └── db.js                    # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── notesController.js
│   │   └── aiController.js
│   ├── middleware/
│   │   ├── authMiddleware.js        # JWT verification
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   └── Note.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── notesRoutes.js
│   │   ├── aiRoutes.js
│   │   └── shareRoutes.js
│   ├── services/
│   │   └── aiService.js             # LLM integration (isolated)
│   ├── .env.example
│   └── server.js
│
└── sample-outputs/
    ├── api-responses/               # Real API response examples
    ├── ai-summaries/                # Real AI output examples
    ├── screenshots/                 # App screenshots
    └── db-schema.json               # Database schema
```

---

## Getting Started

### Prerequisites

- Node.js 20+
- MongoDB running locally **or** a MongoDB Atlas connection URI
- An OpenAI-compatible API key (OpenAI, or any proxy like aipipe.org)

### 1. Clone the Repository

```bash
git clone https://github.com/pranavgupta6/peblo-notes.git
cd peblo-notes
```

### 2. Backend Setup

```bash
cd server
npm install
cp .env.example .env
```

Open `server/.env` and fill in your values (see [Environment Variables](#environment-variables) below), then:

```bash
npm run dev
```

The server starts on `http://localhost:5000`. You should see:

```
MongoDB connected: localhost
Server running on port 5000
```

### 3. Frontend Setup

Open a new terminal:

```bash
cd client
npm install
cp .env.example .env
```

Open `client/.env` and set `VITE_API_URL` if your backend runs on a different port, then:

```bash
npm run dev
```

The app opens at `http://localhost:5173`.

### 4. Test the Application

**Option A — Use the UI:**
1. Visit `http://localhost:5173`
2. Click "Create an account" and sign up
3. Create a note, add content, click "Generate" in the AI panel
4. Use the sidebar filters on the Notes page to search and filter
5. Open a note and click "Generate Share Link" — open the link in incognito

**Option B — Use Postman:**
Import the endpoints from the [API Documentation](#api-documentation) section below.
Start with `POST /api/auth/signup`, copy the returned token, and use it as a Bearer token on all subsequent requests.

---

## Environment Variables

### Server — `server/.env.example`

```
PORT=5000
MONGODB_URI=
JWT_SECRET=
OPENAI_API_KEY=
OPENAI_BASE_URL=https://api.openai.com/v1
CLIENT_URL=http://localhost:5173
```

| Variable | Description |
|---|---|
| `PORT` | Port the Express server listens on (default: 5000) |
| `MONGODB_URI` | MongoDB connection string — local or Atlas |
| `JWT_SECRET` | Secret key used to sign JWTs — use a long random string |
| `OPENAI_API_KEY` | API key for your LLM provider |
| `OPENAI_BASE_URL` | Base URL of OpenAI-compatible API (change for proxy services) |
| `CLIENT_URL` | Frontend URL — used for CORS and share link generation |

### Client — `client/.env.example`

```
VITE_API_URL=http://localhost:5000/api
```

| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the backend API |

> **Never commit real `.env` files.** Both are listed in `.gitignore`.

---

## API Documentation

### Authentication

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | No | Register a new user |
| POST | `/api/auth/login` | No | Login, returns JWT |
| GET | `/api/auth/me` | Yes | Get current authenticated user |

**POST `/api/auth/signup`**
```json
// Request body
{ "name": "Pranav Gupta", "email": "pranav@example.com", "password": "mypassword" }

// Response 201
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "user": { "id": "68...", "name": "Pranav Gupta", "email": "pranav@example.com" }
}
```

---

### Notes

All note endpoints require `Authorization: Bearer <token>` header.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/notes` | Get all notes (supports query params) |
| POST | `/api/notes` | Create a new note |
| GET | `/api/notes/insights` | Get dashboard insights |
| GET | `/api/notes/:id` | Get a single note |
| PATCH | `/api/notes/:id` | Update note (used by auto-save) |
| DELETE | `/api/notes/:id` | Delete a note |
| PATCH | `/api/notes/:id/archive` | Toggle archive status |
| POST | `/api/notes/:id/share` | Generate public share link |
| DELETE | `/api/notes/:id/share` | Revoke public share link |

**GET `/api/notes` — Query Parameters**

| Param | Type | Example | Description |
|---|---|---|---|
| `search` | string | `?search=sprint` | Full-text search on title and content |
| `tags` | string | `?tags=work,meeting` | Filter by tags (comma-separated, `$in` match) |
| `category` | string | `?category=work` | Filter by category |
| `archived` | boolean | `?archived=true` | Show archived notes |
| `sort` | string | `?sort=oldest` | Sort: `updatedAt` (default), `newest`, `oldest` |

---

### AI

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| POST | `/api/ai/generate` | Yes | Generate AI insights for a note |

**POST `/api/ai/generate`**
```json
// Request body
{ "noteId": "68..." }

// Response 200
{
  "success": true,
  "data": {
    "summary": "This note covers sprint planning for Week 3...",
    "action_items": ["Prepare UI mockups by Wednesday", "Review API structure"],
    "suggested_title": "Sprint 3 Planning — UI & API Deliverables",
    "generatedAt": "2026-05-20T10:30:00.000Z"
  }
}
```

---

### Public Share

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| GET | `/api/shared/:shareId` | No | Get a publicly shared note |

Returns only safe public fields — no user ID or internal metadata exposed.

---

## AI Integration

AI insights are generated **only on explicit user action** — never automatically on save. This avoids unnecessary API calls and keeps costs predictable.

**How it works:**
1. User clicks "Generate" in the editor sidebar
2. Frontend calls `POST /api/ai/generate` with the note ID
3. Backend validates the note belongs to the user and has sufficient content (≥20 characters)
4. `aiService.js` sends the note title and content to the LLM with a structured prompt
5. The model returns a raw JSON object with `summary`, `action_items`, and `suggested_title`
6. Results are stored on the Note document (`aiSummary`, `aiActionItems`, `aiSuggestedTitle`)
7. `aiUsageCount` is incremented on the note for dashboard tracking

**Prompt design:**
The system prompt instructs the model to return only raw JSON with no markdown formatting. A post-processing step strips any accidentally included code fences before parsing, making the integration robust to model variations.

**Provider:**
Uses an OpenAI-compatible API endpoint. Switching providers only requires changing `OPENAI_BASE_URL` and `OPENAI_API_KEY` in the server `.env` — no code changes needed.

---

## Database Schema

### User

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | Auto-generated |
| `name` | String | Required |
| `email` | String | Required, unique, lowercase |
| `password` | String | bcrypt hashed (12 salt rounds), never returned in responses |
| `createdAt` | Date | Auto (timestamps) |
| `updatedAt` | Date | Auto (timestamps) |

### Note

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | Auto-generated |
| `user` | ObjectId | Ref: User, required |
| `title` | String | Default: "Untitled Note" |
| `content` | String | Raw text |
| `tags` | [String] | Array of lowercase tag strings |
| `category` | String | Default: "general" |
| `isArchived` | Boolean | Default: false |
| `isPublic` | Boolean | Default: false |
| `shareId` | String | nanoid(12), generated on share |
| `aiSummary` | String | Nullable |
| `aiActionItems` | [String] | Array |
| `aiSuggestedTitle` | String | Nullable |
| `aiGeneratedAt` | Date | Nullable |
| `aiUsageCount` | Number | Default: 0 |
| `wordCount` | Number | Computed on every save via pre-save hook |
| `createdAt` | Date | Auto (timestamps) |
| `updatedAt` | Date | Auto (timestamps) |

**Indexes:**
- `user` — regular index for query performance
- `tags` — regular index for tag filtering
- `title + content` — MongoDB text index for full-text keyword search

---

## Design Decisions

**Auto-save with debounce** — The editor debounces PATCH requests by 1 second after every keystroke. This means a user typing continuously only triggers one API call per second of pause, not one per character. A "Saving... / Saved / Error" indicator gives clear feedback without being intrusive.

**JWT in localStorage** — JWT is stored in `localStorage` for simplicity in this project. The Axios request interceptor attaches it automatically to every request. The response interceptor handles 401s globally — clearing the token and redirecting to login. In a production environment, `httpOnly` cookies would be the preferred approach.

**AI client lazy initialization** — The OpenAI client is instantiated inside the service function rather than at module load time. This avoids a race condition where the client tries to read `process.env.OPENAI_API_KEY` before `dotenv.config()` has run in `server.js`, which caused crashes in ES Module environments.

**Text index for search** — MongoDB's built-in text index on `title` and `content` allows efficient keyword search without needing a separate search service like Elasticsearch. For the scale of this application, this is the right tradeoff.

**Public share via nanoid** — Share links use a 12-character nanoid (`~70 billion` combinations) making them unguessable. The public endpoint checks both `shareId` match and `isPublic: true`, so revoking a share (setting `isPublic: false`) immediately invalidates the link even if someone has the URL.

**`/api/notes/insights` before `/:id`** — The insights route is defined before the parameterised `/:id` route in Express to prevent Express from treating the string "insights" as a note ID and returning a 404.

**Separation of AI concerns** — All LLM logic lives in `server/services/aiService.js`. Controllers only handle request/response. This makes it trivial to swap AI providers — only the service file needs updating.

---

## Sample Outputs

See the `/sample-outputs/` folder for:

- `api-responses/` — Real JSON responses from every major endpoint
- `ai-summaries/example-ai-output.json` — Real AI-generated insights output
- `db-schema.json` — Full schema reference
- `screenshots/` — App screenshots (login, dashboard, editor, AI panel, public note page)

---

## Demo Video

▶ [Watch the demo walkthrough](https://drive.google.com/file/d/1TGHHWvqJm--Dg2QqTzapM1LGymmAxMU2/view?usp=sharing)

**The video covers:**
1. Signing up and logging in
2. Creating notes and using the editor with auto-save
3. Generating AI insights live
4. Searching and filtering notes
5. Generating and opening a public share link
6. Dashboard stats and weekly activity chart

---

*Built for the Peblo Full Stack Developer Challenge.*
