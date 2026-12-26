const WebSocket = require("ws");
const { URL } = require("url");

const Match = require("../models/Match");
const Ball = require("../models/Ball");
const { liveHub } = require("./liveHub");
const { registerChatClient } = require("../services/chatService");

const attachWebSocketServer = (httpServer) => {
  const wss = new WebSocket.Server({
    noServer: true
  });

  httpServer.on("upgrade", (request, socket, head) => {
    let url;

    try {
      url = new URL(request.url, "http://localhost");
    } catch {
      socket.destroy();
      return;
    }

    if (url.pathname !== "/ws") {
      socket.destroy();
      return;
    }

    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit("connection", ws, request, url);
    });
  });

  wss.on("connection", async (ws, request, url) => {
    const matchId = url.searchParams.get("matchId");
    const sinceParam = url.searchParams.get("since") || "0";

    const since = Number(sinceParam);

    if (
      !matchId ||
      !/^\d+$/.test(sinceParam) ||
      !Number.isSafeInteger(since) ||
      since < 0
    ) {
      ws.close(1008, "Invalid matchId or since");
      return;
    }

    let lastSentSeq = since;
    let replaying = true;
    let liveBuffer = [];
    let closed = false;

    const sendBall = (ball) => {
      if (ws.readyState !== WebSocket.OPEN) return;

      if (ball.seq <= lastSentSeq) return;

      ws.send(
        JSON.stringify({
          type: "ball",
          ...ball
        })
      );

      lastSentSeq = ball.seq;
    };

    // Subscribe before fetching replay to prevent missed balls.
    const onLiveBall = (ball) => {
      if (closed || ball.matchId !== matchId) return;

      if (ball.seq <= lastSentSeq) return;

      if (replaying) {
        liveBuffer.push(ball);
      } else {
        sendBall(ball);
      }
    };

    liveHub.on("ball", onLiveBall);

    registerChatClient(ws, matchId);

    ws.on("close", () => {
      closed = true;
      liveHub.off("ball", onLiveBall);
    });

    ws.on("error", () => {
      closed = true;
      liveHub.off("ball", onLiveBall);
    });

    try {
      const match = await Match.findOne({ matchId }).lean();

      if (!match) {
        ws.close(1008, "Match not found");
        return;
      }

      // Fetch missed balls in ascending sequence order.
      const missedBalls = await Ball.find({
        matchId,
        seq: { $gt: since }
      })
        .sort({ seq: 1 })
        .lean();

      if (closed || ws.readyState !== WebSocket.OPEN) return;

      for (const ball of missedBalls) {
        sendBall(ball);
      }

      // Drain buffered live events in sequence order.
      while (liveBuffer.length > 0) {
        const pending = liveBuffer
          .splice(0)
          .sort((a, b) => a.seq - b.seq);

        for (const ball of pending) {
          sendBall(ball);
        }
      }

      // Any events arriving from now on are sent directly.
      replaying = false;

      // Final drain protects against events buffered during the transition.
      if (liveBuffer.length > 0) {
        const pending = liveBuffer
          .splice(0)
          .sort((a, b) => a.seq - b.seq);

        for (const ball of pending) {
          sendBall(ball);
        }
      }

      console.log(
        `WebSocket connected: match=${matchId}, since=${since}, lastSent=${lastSentSeq}`
      );
    } catch (error) {
      console.error("WebSocket replay error:", error.message);

      if (ws.readyState === WebSocket.OPEN) {
        ws.close(1011, "Unable to load ball replay");
      }

      liveHub.off("ball", onLiveBall);
    }
  });

  console.log("WebSocket server attached at /ws");

  return wss;
};

module.exports = attachWebSocketServer;
