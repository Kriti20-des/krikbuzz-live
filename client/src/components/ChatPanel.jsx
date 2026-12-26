
import { useEffect, useState } from "react";
import apiRequest from "../services/api";

function ChatPanel({ matchId }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [connection, setConnection] = useState("Connecting...");

  useEffect(() => {
    let active = true;
    let socket;
    let reconnectTimer;

    const loadMessages = async () => {
      try {
        const data = await apiRequest(`/matches/${matchId}/chat`);

        if (active) {
          setMessages(data.messages || []);
        }
      } catch (err) {
        if (active) setError(err.message);
      }
    };

    loadMessages();

    const connect = () => {
      if (!active) return;

      socket = new WebSocket(
        `ws://localhost:5000/ws?matchId=${matchId}&since=0`
      );

      socket.onopen = () => {
        setConnection("Connected");
      };

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data.type === "chat") {
            setMessages((previous) => {
              if (previous.some((item) => item.id === data.message.id)) {
                return previous;
              }

              return [...previous, data.message].slice(-50);
            });
          }
        } catch (err) {
          console.error("Chat message error:", err);
        }
      };

      socket.onclose = () => {
        if (!active) return;

        setConnection("Disconnected. Reconnecting...");
        reconnectTimer = setTimeout(connect, 3000);
      };

      socket.onerror = () => {
        socket.close();
      };
    };

    connect();

    return () => {
      active = false;
      clearTimeout(reconnectTimer);

      if (socket) {
        socket.onclose = null;
        socket.close();
      }
    };
  }, [matchId]);

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!text.trim()) return;

    setLoading(true);
    setError("");

    try {
      const data = await apiRequest(`/matches/${matchId}/chat`, {
        method: "POST",
        body: JSON.stringify({ text: text.trim() })
      });

      setMessages((previous) => {
        if (previous.some((item) => item.id === data.chat.id)) {
          return previous;
        }

        return [...previous, data.chat].slice(-50);
      });

      setText("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="chat-section">
      <div className="chat-heading">
        <h3>Fan Chat 💬</h3>
        <span>{connection}</span>
      </div>

      <div className="chat-messages" aria-live="polite">
        {messages.length === 0 ? (
          <p>No messages yet. Start the conversation!</p>
        ) : (
          messages.map((message) => (
            <div className="chat-message" key={message.id}>
              <strong>{message.user?.name || "Fan"}</strong>
              <p>{message.text}</p>
            </div>
          ))
        )}
      </div>

      <form className="chat-form" onSubmit={sendMessage}>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a message..."
          maxLength={300}
          aria-label="Chat message"
          required
        />

        <button type="submit" disabled={loading || !text.trim()}>
          {loading ? "Sending..." : "Send"}
        </button>
      </form>

      {error && <p className="dashboard-error" role="alert">{error}</p>}

      <p className="chat-note">
        Messages are checked by AI moderation. Maximum 5 messages per 10 seconds.
      </p>
    </section>
  );
}

export default ChatPanel;
