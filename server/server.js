require("dotenv").config();

const express = require("express");
const http = require("http");
const cors = require("cors");
const helmet = require("helmet");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const matchRoutes = require("./routes/matchRoutes");
const predictionRoutes = require("./routes/predictionRoutes");

const { startDemoSimulator } = require("./simulator/matchSimulator");
const attachWebSocketServer = require("./realtime/wsServer");
const chatRoutes = require("./routes/chatRoutes");


const app = express();

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true
  })
);

app.use(express.json({ limit: "10kb" }));

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/matches", predictionRoutes);
app.use("/api/matches", chatRoutes);

const PORT = process.env.PORT || 5000;

// Both Express and WebSocket use the same HTTP server.
const httpServer = http.createServer(app);

const startServer = async () => {
  try {
    await connectDB();

    attachWebSocketServer(httpServer);

    httpServer.listen(PORT, () => {
      console.log(`Krikbuzz API running on port ${PORT}`);
      startDemoSimulator();
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
