
const express = require("express");
const Match = require("../models/Match");
const Ball = require("../models/Ball");
const Prediction = require("../models/Prediction");
const { protect } = require("../middleware/auth");

const router = express.Router();

// POST /api/matches/:id/predictions
router.post("/:id/predictions", protect, async (req, res) => {
  try {
    const { id } = req.params;
    const { innings, over, bucket } = req.body;

    // Validate prediction input
    if (
      !Number.isInteger(innings) ||
      ![1, 2].includes(innings) ||
      !Number.isInteger(over) ||
      over < 1 ||
      over > 20 ||
      !["0-5", "6-10", "11+"].includes(bucket)
    ) {
      return res.status(400).json({
        message: "Invalid innings, over, or prediction bucket"
      });
    }

    // Find match
    const match = await Match.findOne({ matchId: id });

    if (!match) {
      return res.status(404).json({
        message: "Match not found"
      });
    }

    if (match.status !== "live") {
      return res.status(400).json({
        message: "Predictions are available only for live matches"
      });
    }

    const currentCycle = match.currentCycle || 1;

    // Only allow predictions for the current innings.
    if (innings !== match.currentInnings) {
      return res.status(400).json({
        message: "Predictions are allowed only for the current innings"
      });
    }

    // Check whether this over has already started.
    const overStarted = await Ball.exists({
      matchId: id,
      cycle: currentCycle,
      innings,
      over
    });

    if (overStarted) {
      return res.status(400).json({
        message: "Predictions are locked because this over has started"
      });
    }

    // Save prediction
    const prediction = await Prediction.create({
      matchId: id,
      cycle: currentCycle,
      innings,
      over,
      user: req.user._id,
      bucket
    });

    return res.status(201).json({
      message: "Prediction submitted successfully",
      prediction
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "You have already predicted for this over"
      });
    }

    console.error("Prediction error:", error.message);

    return res.status(500).json({
      message: "Failed to submit prediction"
    });
  }
});



// GET /api/matches/:id/leaderboard
router.get("/:id/leaderboard", async (req, res) => {
  try {
    const leaderboard = await Prediction.aggregate([
      {
        $match: {
          matchId: req.params.id,
          isScored: true
        }
      },
      {
        $group: {
          _id: "$user",
          totalPoints: { $sum: "$points" },
          predictionsMade: { $sum: 1 },
          correctPredictions: {
            $sum: {
              $cond: [{ $eq: ["$points", 10] }, 1, 0]
            }
          }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user"
        }
      },
      { $unwind: "$user" },
      {
        $project: {
          _id: 0,
          userId: "$user._id",
          name: "$user.name",
          totalPoints: 1,
          predictionsMade: 1,
          correctPredictions: 1
        }
      },
      { $sort: { totalPoints: -1 } }
    ]);

    return res.status(200).json({
      matchId: req.params.id,
      leaderboard
    });
  } catch (error) {
    console.error("Leaderboard error:", error.message);
    return res.status(500).json({
      message: "Failed to fetch leaderboard"
    });
  }
});


module.exports = router;
