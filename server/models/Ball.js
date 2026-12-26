const mongoose = require("mongoose");

const ballSchema = new mongoose.Schema(
  {
    matchId: {
     type: String,
     required: true,
   },

    seq: {
      type: Number,
      required: true,
    },

    innings: {
      type: Number,
      required: true,
      enum: [1, 2],
    },

    cycle: {
      type: Number,
      required: true,
      default: 1,
      min: 1
   },

    over: {
      type: Number,
      required: true,
      min: 1,
    },

    ballInOver: {
      type: Number,
      required: true,
      min: 1,
    },

    batsman: {
      type: String,
      required: true,
    },

    bowler: {
      type: String,
      required: true,
    },

    runs: {
      batsman: {
        type: Number,
        default: 0,
        min: 0,
      },

      extras: {
        type: Number,
        default: 0,
        min: 0,
      },

      total: {
        type: Number,
        required: true,
        min: 0,
      },
    },

    extras: {
      type: {
        type: String,
        enum: ["none", "wide", "no-ball", "bye", "leg-bye"],
        default: "none",
      },

      runs: {
        type: Number,
        default: 0,
      },
    },

    isLegal: {
      type: Boolean,
      default: true,
    },

    wicket: {
      isWicket: {
        type: Boolean,
        default: false,
      },

      playerOut: String,

      kind: {
        type: String,
        enum: [
          "bowled",
          "caught",
          "lbw",
          "run-out",
          "stumped",
          "hit-wicket",
          "retired-out",
        ],
      },
    },

    commentary: {
      type: String,
      default: "Commentary pending...",
    },

    commentaryStatus: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

// Every match must have unique sequence numbers.
ballSchema.index(
  { matchId: 1, seq: 1 },
  { unique: true }
);


module.exports = mongoose.model("Ball", ballSchema);