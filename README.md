# Krikbuzz Live 🏏

**Krikbuzz Live** is a real-time cricket match application built using React, Node.js, Express, MongoDB, and WebSockets. It provides live score updates, ball-by-ball delivery information, match predictions, a leaderboard, fan chat, AI commentary, and an AI-powered match assistant.

## Live Deployment

- **Frontend:** https://krikbuzz-live-two-rho.vercel.app
- **Backend:** https://krikbuzz-live-api-36j7.onrender.com
- **Health Check:** https://krikbuzz-live-api-36j7.onrender.com/api/health
- **GitHub Repository:** https://github.com/Kriti20-des/krikbuzz-live

## Features

- Live cricket scoreboard with automatic ball updates.
- Ball-by-ball delivery feed.
- Real-time updates using WebSockets.
- User authentication with JWT.
- Fan and admin roles.
- Match run predictions with points-based scoring.
- Prediction leaderboard.
- Fan chat with rate limiting and AI moderation.
- AI-generated ball commentary.
- Ask the Match assistant using available match data.
- Admin-only manual ball simulation.
- Responsive frontend for desktop and mobile.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Real-time communication | WebSocket (`ws`) |
| Authentication | JWT, bcryptjs |
| AI integration | Groq API |
| Security | Helmet, CORS, express-rate-limit |
| Frontend hosting | Vercel |
| Backend hosting | Render |
| Database hosting | MongoDB Atlas |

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
├── .env.example
├── ARCHITECTURE.md
└── README.md
```

## Prerequisites

- Node.js and npm
- MongoDB (local installation or MongoDB Atlas)
- Groq API key for AI functionality

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Kriti20-des/krikbuzz-live.git
cd krikbuzz-live
```

### 2. Configure the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory using the variables documented in the root `.env.example` file.

Configure your own values:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/krikbuzz_live
JWT_SECRET=your_secure_secret
CLIENT_URL=http://localhost:5173
GROQ_API_KEY=your_groq_api_key
REDIS_URL=redis://localhost:6379
ADMIN_EMAIL=admin@krikbuzz.com
ADMIN_PASSWORD=your_secure_admin_password
```

Do not commit actual credentials or API keys.

### 3. Seed the Demo Match

```bash
npm run match:seed
```

### 4. Start the Backend

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

### 5. Configure and Start the Frontend

Open another terminal:

```bash
cd client
npm install
```

Create a frontend `.env` file with:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

## API Endpoints

All REST endpoints use the `/api` prefix.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Backend health check |
| POST | `/api/auth/signup` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/matches` | Retrieve matches |
| GET | `/api/matches/:id/score` | Retrieve scoreboard |
| GET | `/api/matches/:id/balls?since=0` | Retrieve ball history |
| POST | `/api/matches/:id/predictions` | Submit prediction |
| GET | `/api/matches/:id/leaderboard` | Retrieve leaderboard |
| GET | `/api/matches/:id/chat` | Retrieve chat history |
| POST | `/api/matches/:id/chat` | Send chat message |
| POST | `/api/matches/:id/ask` | Ask the match assistant |
| POST | `/api/matches/:id/simulate` | Admin-only ball simulation |

Protected endpoints require a valid JWT bearer token.

## WebSocket Communication

Local connection:

```text
ws://localhost:5000/ws?matchId=demo&since=0
```

Production connection:

```text
wss://krikbuzz-live-api-36j7.onrender.com/ws?matchId=demo&since=0
```

The WebSocket server provides:

- Live ball updates.
- Increasing ball sequence numbers.
- Missed-ball replay after reconnection.
- Real-time updates without refreshing the frontend.

## Prediction Scoring

Users predict the total runs scored in an over.

| Prediction Result | Points |
|---|---:|
| Exact bucket | 10 |
| Adjacent bucket | 3 |
| Incorrect bucket | 0 |

Available prediction buckets:

- 0–5 runs
- 6–10 runs
- 11+ runs

Predictions are limited to one per user per over and are locked when the over starts.

## Demo Match

```text
Match ID: demo
Team A: Mumbai Strikers
Team B: Delhi Warriors
```

The demo simulator continuously generates deliveries for the live scoreboard.

## Security

- Password hashing using bcryptjs.
- JWT-based authentication.
- Role-based authorization.
- Rate limiting for authentication and chat.
- Helmet security headers.
- Configured CORS restrictions.
- AI-based moderation for fan messages.

## Testing and Verification Status

The following features have been verified on the deployed application:

- User signup and login.
- Live scoreboard loading.
- Automatic score updates through WebSockets without page refresh.
- Prediction submission.
- Frontend and backend communication after production CORS configuration.

The leaderboard displays a pending state until predictions are scored after completion of the relevant over.

AI-dependent features, including commentary, chat moderation, and Ask the Match, require further verification.

## AI Usage and Limitations

Groq API is integrated for AI-generated commentary, fan chat moderation, and Ask the Match.

AI commentary is processed asynchronously so that AI response delays do not stop the match simulator.

During deployment testing, the configured Groq free-tier model reached its daily request limit (HTTP 429). Consequently, AI-dependent features could not all be fully verified during that testing period.

AI functionality depends on the configured model's availability and applicable rate limits.

## Architecture

For the system architecture, database design, real-time communication flow, and design decisions, see [ARCHITECTURE.md](./ARCHITECTURE.md).

## Environment Variables and Secrets

See [`.env.example`](./.env.example) for the required environment variable names.

- Never commit `.env` files.
- Never expose database credentials, JWT secrets, or API keys.
- Configure production secrets through the hosting provider's environment settings.

## License

This project was developed as a software engineering project.
