
const Chat = require("../models/Chat");

// Keep separate WebSocket clients for each match.
const matchClients = new Map();

const registerChatClient = (ws, matchId) => {
  if (!matchClients.has(matchId)) {
    matchClients.set(matchId, new Set());
  }

  const clients = matchClients.get(matchId);
  clients.add(ws);

  const removeClient = () => {
    clients.delete(ws);

    if (clients.size === 0) {
      matchClients.delete(matchId);
    }
  };

  ws.on("close", removeClient);
  ws.on("error", removeClient);
};

const publishChat = (matchId, message) => {
  const clients = matchClients.get(matchId);

  if (!clients) return;

  const payload = JSON.stringify({
    type: "chat",
    message
  });

  for (const client of clients) {
    if (client.readyState === 1) {
      client.send(payload);
    }
  }
};

const saveChatMessage = async ({ matchId, userId, text }) => {
  const chat = await Chat.create({
    matchId,
    user: userId,
    text
  });

  const populatedChat = await Chat.findById(chat._id)
    .populate("user", "name")
    .lean();

  const message = {
    id: populatedChat._id,
    matchId: populatedChat.matchId,
    text: populatedChat.text,
    user: {
      id: populatedChat.user._id,
      name: populatedChat.user.name
    },
    createdAt: populatedChat.createdAt
  };

  publishChat(matchId, message);

  return message;
};

module.exports = {
  registerChatClient,
  saveChatMessage
};
