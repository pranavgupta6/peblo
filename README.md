# Peblo Notes
### Collaborative AI-Powered Notes Workspace

> A full-stack MERN application built as part of the Peblo Full Stack Developer Challenge.

## Features
- 🔐 Secure JWT authentication (signup, login, persistent sessions)
- 📝 Rich notes workspace with auto-save (1s debounce)
- 🏷️ Tag and category organisation
- ✨ AI-powered insights — summary, action items, title suggestions
- 🔍 Full-text search and multi-tag filtering
- 🔗 Public note sharing via unique links
- 📊 Productivity dashboard with weekly activity chart
- 📦 Note archiving

## Tech Stack
| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router v6, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs |
| AI | OpenAI-compatible API (gpt-4o-mini) |
| Notifications | react-hot-toast |

## Project Structure

```text
peblo-notes/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   ├── notes/
│   │   │   ├── dashboard/
│   │   │   └── shared/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   └── vite.config.js
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── notesController.js
│   │   ├── aiController.js
│   │   └── shareController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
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
│   │   └── aiService.js
│   ├── .env.example
│   └── server.js
├── sample-outputs/
│   ├── api-responses/
│   ├── ai-summaries/
│   ├── db-schema.json
│   └── screenshots/
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites
- Node.js 20+
- MongoDB running locally OR a MongoDB Atlas URI
- An OpenAI-compatible API key

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd peblo-notes
```

### 2. Backend setup
```bash
cd server
npm install
cp .env.example .env
# Fill in your values in .env
npm run dev
```

### 3. Frontend setup
```bash
cd ../client
npm install
cp .env.example .env
npm run dev
```

### 4. Open the app
Visit http://localhost:5173

## Environment Variables

### Server (/server/.env)
| Variable | Description |
|---|---|
| PORT | Server port (default: 5000) |
| MONGODB_URI | MongoDB connection string |
| JWT_SECRET | Secret for signing JWTs |
| OPENAI_API_KEY | Your AI provider API key |
| OPENAI_BASE_URL | AI provider base URL |
| CLIENT_URL | Frontend URL for CORS |

### Client (/client/.env)
| Variable | Description |
|---|---|
| VITE_API_URL | Backend API base URL |

## API Endpoints

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /api/auth/signup | No | Register new user |
| POST | /api/auth/login | No | Login, returns JWT |
| GET | /api/auth/me | Yes | Get current user |

### Notes
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | /api/notes | Yes | Get all notes (search, filter, sort) |
| POST | /api/notes | Yes | Create note |
| GET | /api/notes/:id | Yes | Get single note |
| PATCH | /api/notes/:id | Yes | Update note (auto-save) |
| DELETE | /api/notes/:id | Yes | Delete note |
| PATCH | /api/notes/:id/archive | Yes | Toggle archive |
| POST | /api/notes/:id/share | Yes | Generate share link |
| DELETE | /api/notes/:id/share | Yes | Revoke share link |
| GET | /api/notes/insights | Yes | Dashboard insights |

### AI
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /api/ai/generate | Yes | Generate AI insights for a note |

### Public
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | /api/shared/:shareId | No | Get publicly shared note |

## AI Integration
AI insights are generated on explicit user request (not automatic).
The AI analyzes note content and returns:
- A 2-3 sentence summary
- Extracted action items
- A suggested title

Results are stored on the note document and displayed in the editor sidebar.

## Design Decisions
- Auto-save uses a 1 second debounce to avoid excessive API calls
- JWT stored in localStorage for simplicity; production would use httpOnly cookies
- Text index on MongoDB for efficient full-text search across title and content
- AI client lazy-initialized inside service function to avoid dotenv timing issues
- Public share page fully accessible without authentication

## Sample Outputs
See /sample-outputs/ for:
- Real API response examples
- AI-generated output examples
- Database schema
- App screenshots

## Demo Video
[Link to your Loom/YouTube demo video]

---
Built with ❤️ for the Peblo Full Stack Developer Challenge

## Final Verification Checklist

Run through EVERY item before submitting:

### Backend
- [ ] POST /api/auth/signup returns 201 with token
- [ ] POST /api/auth/login returns 200 with token
- [ ] GET /api/auth/me returns user when token valid
- [ ] GET /api/notes returns notes array with search/filter working
- [ ] POST /api/notes creates note with wordCount computed
- [ ] PATCH /api/notes/:id auto-saves and recalculates wordCount
- [ ] POST /api/notes/:id/share returns shareId and shareUrl
- [ ] GET /api/shared/:shareId works WITHOUT auth header
- [ ] POST /api/ai/generate returns summary, action_items, suggested_title
- [ ] GET /api/notes/insights returns all dashboard data correctly

### Frontend
- [ ] Login page works, shows errors correctly
- [ ] Signup page works, validates password length
- [ ] Dashboard shows real stats and charts from API
- [ ] Notes list loads, search filters in real time
- [ ] Tag filter works, clear filters works
- [ ] Sort works (latest/newest/oldest)
- [ ] Archive toggle works from notes list
- [ ] Delete works from notes list with confirm
- [ ] Note editor loads existing note data
- [ ] Title and content auto-save with status indicator
- [ ] Tag input: add on Enter, remove with ×
- [ ] AI generate button works, shows insights
- [ ] Use this title button populates title input
- [ ] Share link generates and copies to clipboard
- [ ] Revoke share link works
- [ ] Public note page loads without auth
- [ ] Public note shows AI insights if available
- [ ] 404 page shows for unknown routes
- [ ] Logout clears session and redirects to login
- [ ] Refreshing page keeps user logged in
- [ ] Page titles update correctly on each page

### Submission
- [ ] No .env files committed to git
- [ ] .env.example files present in both /server and /client
- [ ] /sample-outputs/ folder has all JSON files and screenshots
- [ ] README.md is complete with setup instructions
- [ ] App runs from clean clone following README steps
- [ ] Demo video recorded (5-10 min) and link added to README

Do a final git commit with message: feat: complete Peblo Notes submission
