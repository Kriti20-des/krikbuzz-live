
const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema(
  {
    matchId: {
      type: String,
      required: true,
      index: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    text: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 300
    }
  },
  { timestamps: true }
);

chatSchema.index({ matchId: 1, createdAt: -1 });

module.exports = mongoose.model("Chat", chatSchema);
