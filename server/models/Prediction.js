
const mongoose = require("mongoose");

const predictionSchema = new mongoose.Schema(
  {
    matchId: {
      type: String,
      required: true,
      index: true
    },

    cycle: {
      type: Number,
      required: true,
      default: 1
    },

    innings: {
      type: Number,
      required: true,
      enum: [1, 2]
    },

    over: {
      type: Number,
      required: true,
      min: 1,
      max: 20
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    bucket: {
      type: String,
      required: true,
      enum: ["0-5", "6-10", "11+"]
    },

    actualRuns: {
      type: Number,
      default: null
    },

    points: {
      type: Number,
      default: 0
    },

    isScored: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

// One prediction per user, per over, per innings and cycle.
predictionSchema.index(
  {
    matchId: 1,
    cycle: 1,
    innings: 1,
    over: 1,
    user: 1
  },
  { unique: true }
);

module.exports = mongoose.model("Prediction", predictionSchema);
