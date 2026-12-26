const express = require("express");
const Match = require("../models/Match");
const Ball = require("../models/Ball");
const { protect, authorize } = require("../middleware/auth");
const { createNextBall } = require("../simulator/matchSimulator");

const router = express.Router();
const getScoreboard = require("../services/scoreService");
const askMatch = require("../services/askMatchService");

// GET ALL MATCHES
router.get("/", async (req, res) => {
  try {
    const matches = await Match.find().sort({ createdAt: -1 });

    res.status(200).json(matches);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch matches",
    });
  }
});

router.get("/:id/score", async (req, res) => {
  try {
    const scoreboard = await getScoreboard(req.params.id);

    if (!scoreboard) {
      return res.status(404).json({ message: "Match not found" });
    }

    res.status(200).json(scoreboard);
  } catch (error) {
    console.error("Scoreboard error:", error.message);
    res.status(500).json({ message: "Failed to fetch scoreboard" });
  }
});

// GET BALLS AFTER A PARTICULAR SEQUENCE
router.get("/:id/balls", async (req, res) => {
  try {
    const { id } = req.params;

    const since = Number(req.query.since || 0);

    if (!Number.isSafeInteger(since) || since < 0) {
      return res.status(400).json({
        message: "since must be a non-negative integer",
      });
    }

    const match = await Match.findOne({
      matchId: id,
    });

    if (!match) {
      return res.status(404).json({
        message: "Match not found",
      });
    }

    const balls = await Ball.find({
      matchId: id,
      seq: { $gt: since },
    })
      .sort({ seq: 1 })
      .lean();

    res.status(200).json({
      balls,
    });
  } catch (error) {
    console.error("Fetch balls error:", error.message);

    res.status(500).json({
      message: "Failed to fetch balls",
    });
  }
});



// POST /api/matches/:id/ask
router.post("/:id/ask", async (req, res) => {
  try {
    const { question } = req.body;

    if (
      typeof question !== "string" ||
      question.trim().length === 0 ||
      question.trim().length > 500
    ) {
      return res.status(400).json({
        message: "Question must contain 1 to 500 characters"
      });
    }

    const answer = await askMatch(req.params.id, question.trim());

    if (answer === null) {
      return res.status(404).json({
        message: "Match not found"
      });
    }

    return res.status(200).json({ answer });
  } catch (error) {
    console.error("Ask match error:", error.message);

    return res.status(500).json({
      message: "Failed to answer match question"
    });
  }
});

// ADMIN: Manually simulate the next delivery
router.post("/:id/simulate", protect, authorize("admin"), async (req, res) => {
  try {
    if (req.params.id !== "demo") {
      return res.status(404).json({
        message: "Match not found"
      });
    }

    const result = await createNextBall(req.params.id);

    if (result === null) {
      return res.status(404).json({
        message: "Match not found"
      });
    }

    return res.status(200).json({
      message: result.inningsChanged
        ? "New innings started"
        : "Ball simulated successfully",
      result
    });
  } catch (error) {
    console.error("Manual simulation error:", error.message);

    return res.status(500).json({
      message: "Failed to simulate ball"
    });
  }
});


module.exports = router;