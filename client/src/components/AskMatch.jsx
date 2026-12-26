
import { useState } from "react";
import apiRequest from "../services/api";

function AskMatch({ matchId }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAsk = async (e) => {
    e.preventDefault();

    if (!question.trim()) return;

    setLoading(true);
    setError("");
    setAnswer("");

    try {
      const data = await apiRequest(`/matches/${matchId}/ask`, {
        method: "POST",
        body: JSON.stringify({
          question: question.trim()
        })
      });

      setAnswer(data.answer);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="ask-section">
      <h3>Ask the Match 🤖</h3>

      <p>Ask questions about the current match.</p>

      <form onSubmit={handleAsk} className="ask-form">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Example: What is the current score?"
          maxLength={500}
          aria-label="Ask a question about the match"
          required
        />

        <button type="submit" disabled={loading || !question.trim()}>
          {loading ? "Thinking..." : "Ask"}
        </button>
      </form>

      {answer && (
        <div className="ask-answer" aria-live="polite">
          <strong>Answer:</strong>
          <p>{answer}</p>
        </div>
      )}

      {error && (
        <p className="dashboard-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}

export default AskMatch;
