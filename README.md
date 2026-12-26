# Krikbuzz Live

A real-time cricket match application built with React, Node.js, Express, MongoDB, and WebSockets. It provides live score updates, ball-by-ball commentary, match predictions, a leaderboard, fan chat, and an AI-powered match assistant.

## Features

- Live cricket scoreboard with automatic ball updates.
- Ball-by-ball delivery feed.
- Real-time updates using WebSockets.
- User authentication with JWT.
- Fan and admin roles.
- Match run predictions with points-based scoring.
- Match prediction leaderboard.
- Fan chat with message rate limiting and AI moderation.
- AI-generated ball commentary.
- Ask the Match assistant using available match data.
- Admin-only manual ball simulation.
- Responsive frontend for desktop and mobile.

## Technology Stack

**Frontend:** React, Vite, JavaScript, CSS

**Backend:** Node.js, Express.js

**Database:** MongoDB, Mongoose

**Real-time Communication:** WebSocket (`ws`)

**Authentication:** JWT, bcrypt

**AI Integration:** Groq API

**Additional:** Helmet, CORS, express-rate-limit

## Project Structure

```text
krikbuzz-live/
├── client/
│   ├── src/
│   └── package.json
├── server/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── realtime/
│   ├── routes/
│   ├── scripts/
│   ├── services/
│   ├── simulator/
│   ├── server.js
│   └── package.json
└── README.md
```

## Prerequisites

- Node.js and npm
- MongoDB
- Groq API key for AI features

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd krikbuzz-live
```

### 2. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/krikbuzz_live
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
GROQ_API_KEY=your_groq_api_key
REDIS_URL=redis://localhost:6379
ADMIN_EMAIL=admin@krikbuzz.com
ADMIN_PASSWORD=your_admin_password
```

Seed the demo match:

```bash
npm run match:seed
```

Start the backend:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the frontend at:

http://localhost:5173

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/auth/signup` | Register a user |
| POST | `/api/auth/login` | Login |
| GET | `/api/matches` | Get matches |
| GET | `/api/matches/:id/score` | Get live scoreboard |
| GET | `/api/matches/:id/balls?since=0` | Get ball history |
| POST | `/api/matches/:id/predictions` | Submit prediction |
| GET | `/api/matches/:id/leaderboard` | Get leaderboard |
| GET | `/api/matches/:id/chat` | Get chat history |
| POST | `/api/matches/:id/chat` | Send chat message |
| POST | `/api/matches/:id/ask` | Ask the match assistant |
| POST | `/api/matches/:id/simulate` | Admin-only ball simulation |

### WebSocket

```text
ws://localhost:5000/ws?matchId=demo&since=0
```

The WebSocket connection provides real-time ball updates and missed-ball replay.

## Demo Match

```text
Match ID: demo
Team A: Mumbai Strikers
Team B: Delhi Warriors
```

## Security

- Password hashing with bcrypt.
- JWT-based authentication.
- Role-based access control.
- Rate limiting for authentication and chat.
- Helmet security headers.
- AI moderation for fan messages.

## Notes

- Keep API keys and environment variables private.
- Never commit `.env` or other secret files.
- AI features depend on the availability and quota of the configured Groq API.
