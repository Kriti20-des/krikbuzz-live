
# Krikbuzz Live - System Architecture

## 1. Project Overview

Krikbuzz Live is a real-time cricket match application built using React, Node.js, Express, MongoDB, and WebSockets.

The application provides live score updates, ball-by-ball delivery information, fan predictions, a leaderboard, fan chat, AI commentary, and an AI-powered match question-answering feature.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Real-time communication | WebSocket (ws) |
| Authentication | JWT, bcryptjs |
| AI integration | Groq API |
| Deployment - Frontend | Vercel |
| Deployment - Backend | Render |
| Database hosting | MongoDB Atlas |

## 3. System Architecture

```text
                  Users / Browser
                        |
                        v
               React + Vite Frontend
                    (Vercel)
                        |
              HTTP REST API Requests
                        |
                        v
               Express.js Backend
                    (Render)
                        |
          +-------------+-------------+
          |             |             |
          v             v             v
       MongoDB       WebSocket      Groq API
       Atlas           Server       (AI Services)
          |             |             |
          |             |       +-----+------+
          |             |       |            |
          |             |   Commentary   AI Chat /
          |             |                Ask Match
          |             |
          +-------------+
                 |
          Persistent Data
          Users, Matches,
          Balls, Predictions,
          Chat Messages
```

## 4. Backend Architecture

The backend is responsible for authentication, match management, score calculation, predictions, chat, AI integration, and real-time communication.

### Main Components

- **Express Server:** Handles HTTP API requests.
- **Authentication:** JWT-based authentication with fan and admin roles.
- **Match Simulator:** Generates continuous demo match deliveries.
- **Score Service:** Calculates runs, wickets, overs, extras, and run rate.
- **WebSocket Server:** Broadcasts live ball updates and supports replay.
- **Prediction Service:** Validates and scores user predictions.
- **Chat Service:** Stores messages and applies AI moderation.
- **AI Commentary:** Generates ball-by-ball commentary asynchronously.
- **Ask Match:** Answers questions using available match scoreboard data.

## 5. Database Design

MongoDB stores the application's persistent data.

### User Collection

Stores:
- Name
- Email
- Hashed password
- User role (fan/admin)

### Match Collection

Stores:
- Match ID
- Match name
- Team information
- Match status
- Current innings
- Batting and bowling teams
- Last ball sequence

### Ball Collection

Stores:
- Match ID
- Sequence number
- Innings and over information
- Batsman and bowler
- Runs and extras
- Wicket information
- AI commentary

### Prediction Collection

Stores:
- User ID
- Match ID
- Innings
- Over
- Predicted run bucket
- Prediction scoring information

### Chat Collection

Stores:
- User ID
- Match ID
- Message text
- Timestamp

## 6. Real-Time Communication

The application uses WebSockets for live match updates.

- Clients connect through `/ws?matchId=demo&since=0`.
- The backend sends missed deliveries in sequence order.
- New deliveries are broadcast to connected clients.
- Each ball has an increasing sequence number.
- The frontend updates the scoreboard without requiring a page refresh.
- Reconnection uses the last received sequence number to request missed deliveries.

## 7. Prediction Logic

Users predict the total runs in an over using three buckets:

- 0-5 runs
- 6-10 runs
- 11+ runs

Prediction rules:
- One prediction per user per over.
- Predictions are locked when the over starts.
- Correct prediction: 10 points.
- Adjacent bucket: 3 points.
- Incorrect prediction: 0 points.

The leaderboard displays users according to their accumulated prediction scores.

## 8. AI Integration

Groq API is used for:

- Ball-by-ball AI commentary.
- Fan chat moderation.
- Ask the Match question-answering.

AI commentary runs asynchronously so that match simulation and live score delivery do not wait for AI responses.

Ask the Match uses available scoreboard information and is instructed not to invent unsupported match facts.

AI features depend on the availability of the configured Groq API model and its rate limits.

## 9. Authentication and Security

- Passwords are hashed using bcryptjs.
- JWT tokens authenticate protected API requests.
- Admin-only operations use role-based authorization.
- Helmet provides HTTP security headers.
- CORS restricts frontend access to the configured origin.
- Express rate limiting protects selected endpoints.
- Chat messages have user-based rate limiting.

## 10. Deployment Architecture

| Component | Hosting |
|---|---|
| React frontend | Vercel |
| Node.js backend | Render |
| Database | MongoDB Atlas |
| AI inference | Groq API |

The frontend communicates with the deployed backend through HTTPS REST APIs and secure WebSockets (WSS).

## 11. Design Decisions and Trade-offs

- React and Vite provide a lightweight frontend development setup.
- Express provides a simple REST API structure.
- MongoDB supports flexible storage of match and delivery data.
- WebSockets provide low-latency live score updates.
- JWT enables stateless authentication.
- Asynchronous AI commentary prevents AI latency from blocking the simulator.
- A demo match simulator provides continuous live data without requiring an external cricket data provider.
- Groq provides AI inference without requiring a paid API plan, subject to free-tier rate limits.

## 12. Current Deployment

Frontend:
https://krikbuzz-live-two-rho.vercel.app

Backend:
https://krikbuzz-live-api-36j7.onrender.com

Health endpoint:
https://krikbuzz-live-api-36j7.onrender.com/api/health
