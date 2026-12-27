# Krikbuzz Live 🏏

Krikbuzz Live is a real-time cricket match application built using React, Node.js, Express, MongoDB, and WebSockets. It provides live score updates, ball-by-ball delivery information, match predictions, a leaderboard, fan chat, AI-generated commentary, and an AI-powered match assistant.

## Live Deployment

- **Frontend:** https://krikbuzz-live-two-rho.vercel.app
- **Backend:** https://krikbuzz-live-api-36j7.onrender.com
- **Backend Health Check:** https://krikbuzz-live-api-36j7.onrender.com/api/health
- **GitHub Repository:** https://github.com/Kriti20-des/krikbuzz-live

## Features

### Live Match Experience
- Live cricket scoreboard with automatic score updates.
- Ball-by-ball delivery feed.
- Real-time updates using WebSockets.
- Automatic match simulation with continuously generated deliveries.
- Reconnection support with missed-ball replay.

### User Authentication
- User registration and login.
- JWT-based authentication.
- Password hashing using bcryptjs.
- Fan and admin roles.
- Protected API routes and role-based authorization.

### Predictions and Leaderboard
- Predict the total runs scored in an over.
- Three prediction buckets: 0–5, 6–10, and 11+ runs.
- One prediction per user per over.
- Predictions are locked when the over starts.
- Points-based scoring system.
- Match prediction leaderboard.

### Fan Chat
- Real-time fan chat.
- Persistent chat messages.
- Chat rate limiting.
- AI moderation integration.

### AI Features
- AI-generated ball-by-ball commentary.
- Ask the Match assistant for match-related questions.
- Match-context-based question answering.
- Asynchronous AI commentary processing so AI response delays do not stop the match simulator.

### Admin Features
- Admin-only manual ball simulation.
- Role-based access control for administrative operations.

### User Interface
- Responsive React frontend.
- Mobile-friendly match dashboard.
- Prediction, leaderboard, fan chat, and Ask the Match sections.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Real-time Communication | WebSocket (`ws`) |
| Authentication | JWT, bcryptjs |
| AI Integration | Groq API |
| Security | Helmet, CORS, express-rate-limit |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Database Hosting | MongoDB Atlas |

## Project Structure

```text
krikbuzz-live/
├── client/
│   ├── src/
│   │   └── components/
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
├── .gitignore
├── ARCHITECTURE.md
└── README.md
```

## Prerequisites

Before running the project locally, install:

- Node.js and npm.
- MongoDB local installation or a MongoDB Atlas account.
- Groq API key for AI-powered functionality.

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Kriti20-des/krikbuzz-live.git
cd krikbuzz-live
```

### 2. Configure the Backend

Open a terminal:

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory using the variables provided in the root `.env.example` file.

Configure the following environment variables with your own values:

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

Do not commit actual credentials, database connection strings, or API keys.

### 3. Seed the Demo Match

From the `server` directory, run:

```bash
npm run match:seed
```

This creates the demo match used by the application.

### 4. Start the Backend

From the `server` directory:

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

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the application:

```text
http://localhost:5173
```

## API Endpoints

All REST API endpoints use the `/api` prefix.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Backend health check |
| POST | `/api/auth/signup` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/matches` | Retrieve available matches |
| GET | `/api/matches/:id/score` | Retrieve match scoreboard |
| GET | `/api/matches/:id/balls?since=0` | Retrieve ball history |
| POST | `/api/matches/:id/predictions` | Submit a prediction |
| GET | `/api/matches/:id/leaderboard` | Retrieve prediction leaderboard |
| GET | `/api/matches/:id/chat` | Retrieve chat history |
| POST | `/api/matches/:id/chat` | Send a chat message |
| POST | `/api/matches/:id/ask` | Ask the match assistant |
| POST | `/api/matches/:id/simulate` | Admin-only manual ball simulation |

Protected endpoints require a valid JWT bearer token.

## WebSocket Communication

The application uses WebSockets for real-time match updates.

**Local connection:**

```text
ws://localhost:5000/ws?matchId=demo&since=0
```

**Production connection:**

```text
wss://krikbuzz-live-api-36j7.onrender.com/ws?matchId=demo&since=0
```

The WebSocket server supports:

- Live ball updates.
- Increasing ball sequence numbers.
- Replay of missed balls after reconnection.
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

Each user can submit one prediction per over. Predictions are locked when the over starts and scored after the relevant over is completed.

## Demo Match

The application includes a continuously running demo match.

- **Match ID:** `demo`
- **Team A:** Mumbai Strikers
- **Team B:** Delhi Warriors

The simulator continuously generates deliveries and updates the live scoreboard.

## Security

The application includes:

- Password hashing using bcryptjs.
- JWT-based authentication.
- Role-based authorization.
- Protected API routes.
- Rate limiting for authentication and chat.
- Helmet security headers.
- Configured CORS restrictions.
- AI moderation integration for fan messages.

## Testing and Verification Status

The following functionality has been tested on the deployed application:

- User signup and login.
- Live scoreboard loading.
- Automatic score updates through WebSockets without page refresh.
- Prediction submission.
- Fan chat message sending.
- Ask the Match question-answering functionality.
- Frontend and backend communication in the production environment.

The leaderboard displays a pending state until the relevant over is completed and predictions are scored.

AI moderation and automatic ball-by-ball AI commentary have not been independently verified end-to-end.

## AI Usage and Limitations

Groq API is integrated for:

- AI-generated ball-by-ball commentary.
- Fan chat moderation.
- Ask the Match question-answering.

Ask the Match functionality has been tested successfully on the deployed application.

Fan chat message sending has also been tested successfully. AI moderation has not been independently verified.

AI commentary is processed asynchronously so that AI response delays do not stop the match simulator.

AI functionality depends on the configured Groq model's availability and applicable API rate limits. During development testing, the free-tier model reached its daily request limit and returned HTTP 429 responses.

## Architecture

For details about the system architecture, database design, real-time communication flow, backend services, and design decisions, see [ARCHITECTURE.md](./ARCHITECTURE.md).

## Environment Variables and Secrets

Refer to [`.env.example`](./.env.example) for the required environment variable names.

- Never commit `.env` files.
- Never expose database credentials, JWT secrets, or API keys.
- Configure production environment variables through the hosting provider's environment settings.

## License

This project was developed as a software engineering project.
