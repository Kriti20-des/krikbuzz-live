const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema(
  {
    matchId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
    },

    teamA: {
      name: {
        type: String,
        required: true,
      },
      shortName: {
        type: String,
        required: true,
      },
    },

    teamB: {
      name: {
        type: String,
        required: true,
      },
      shortName: {
        type: String,
        required: true,
      },
    },

    status: {
      type: String,
      enum: ["upcoming", "live", "completed"],
      default: "upcoming",
    },

    currentInnings: {
      type: Number,
      enum: [1, 2],
      default: 1,
    },

    currentCycle: {
      type: Number,
      default: 1,
      min: 1
    },

    battingTeam: {
      type: String,
      required: true,
    },

    bowlingTeam: {
      type: String,
      required: true,
    },

    lastSeq: {
      type: Number,
      default: 0,
    },

    startedAt: Date,
    completedAt: Date,
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Match", matchSchema);