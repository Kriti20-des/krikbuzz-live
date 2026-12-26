
const express = require("express");
const Match = require("../models/Match");
const Chat = require("../models/Chat");
const { protect } = require("../middleware/auth");
const { saveChatMessage } = require("../services/chatService");
const { moderateMessage } = require("../services/moderationService");

const router = express.Router();

const messageAttempts = new Map();

const checkChatRateLimit = (userId) => {
  const now = Date.now();
  const windowMs = 10 * 1000;

  const previousAttempts = messageAttempts.get(userId) || [];

  const recentAttempts = previousAttempts.filter(
    (timestamp) => now - timestamp < windowMs
  );

  if (recentAttempts.length >= 5) {
    messageAttempts.set(userId, recentAttempts);
    return false;
  }

  recentAttempts.push(now);
  messageAttempts.set(userId, recentAttempts);

  return true;
};

// GET chat history
router.get("/:id/chat", async (req, res) => {
  try {
    const match = await Match.findOne({ matchId: req.params.id });

    if (!match) {
      return res.status(404).json({ message: "Match not found" });
    }

    const messages = await Chat.find({ matchId: req.params.id })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("user", "name")
      .lean();

    return res.status(200).json({
      messages: messages.reverse()
    });
  } catch (error) {
    console.error("Chat history error:", error.message);

    return res.status(500).json({
      message: "Failed to fetch chat messages"
    });
  }
});

// POST a chat message
router.post("/:id/chat", protect, async (req, res) => {
  try {
    const { text } = req.body;

    if (
      typeof text !== "string" ||
      text.trim().length === 0 ||
      text.trim().length > 300
    ) {
      return res.status(400).json({
        message: "Message must contain 1 to 300 characters"
      });
    }

    const match = await Match.findOne({ matchId: req.params.id });

    if (!match) {
      return res.status(404).json({
        message: "Match not found"
      });
    }

    const userId = req.user._id.toString();

    if (!checkChatRateLimit(userId)) {
      return res.status(429).json({
        message: "Rate limit exceeded. Maximum 5 messages per 10 seconds."
      });
    }

    const moderation = await moderateMessage(text.trim());

    if (!moderation.allowed) {
      return res.status(422).json({
        message: "Your message was rejected by AI moderation.",
        reason: moderation.reason
      });
    }

    const message = await saveChatMessage({
      matchId: req.params.id,
      userId,
      text: text.trim()
    });

    return res.status(201).json({
      message: "Chat message sent successfully",
      chat: message
    });
  } catch (error) {
    console.error("Chat send error:", error.message);

    if (
      error.status === 429 ||
      error.code === "rate_limit_exceeded" ||
      error.message.includes("rate_limit_exceeded")
    ) {
      return res.status(503).json({
        message: "AI moderation is temporarily unavailable. Please try again later."
      });
    }

    return res.status(500).json({
      message: "Failed to send chat message"
    });
  }
});

module.exports = router;
