
import { useEffect, useState } from "react";
import apiRequest from "../services/api";

function PredictionPanel({ matchId, scoreboard }) {
  const [bucket, setBucket] = useState("0-5");
  const [leaderboard, setLeaderboard] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const match = scoreboard.match;

  const currentInnings = scoreboard.innings.find(
    (item) => item.innings === match.currentInnings
  );

  const legalBalls = currentInnings?.legalBalls || 0;

  const nextOver =
    Math.floor(legalBalls / 6) +
    (legalBalls % 6 === 0 ? 1 : 2);

  const loadLeaderboard = async () => {
    try {
      const data = await apiRequest(
        `/matches/${matchId}/leaderboard`
      );
      setLeaderboard(data.leaderboard || []);
    } catch (err) {
      console.error("Leaderboard error:", err.message);
    }
  };

  useEffect(() => {
    loadLeaderboard();
  }, [matchId]);

  const submitPrediction = async () => {
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const data = await apiRequest(
        `/matches/${matchId}/predictions`,
        {
          method: "POST",
          body: JSON.stringify({
            innings: match.currentInnings,
            over: nextOver,
            bucket
          })
        }
      );

      setMessage(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="prediction-section">
      <h3>Predict the Next Over</h3>

      <p>
        Innings {match.currentInnings} · Over {nextOver}
      </p>

      <div className="prediction-options">
        {["0-5", "6-10", "11+"].map((option) => (
          <button
            key={option}
            type="button"
            className={bucket === option ? "selected" : ""}
            onClick={() => setBucket(option)}
          >
            {option} runs
          </button>
        ))}
      </div>

      <button
        className="prediction-submit"
        onClick={submitPrediction}
        disabled={loading}
      >
        {loading ? "Submitting..." : "Submit Prediction"}
      </button>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="dashboard-error">{error}</p>}

      <h3 className="innings-title">Leaderboard</h3>

      {leaderboard.length === 0 ? (
        <p>No scored predictions yet.</p>
      ) : (
        <div className="leaderboard-list">
          {leaderboard.map((player, index) => (
            <div className="leaderboard-item" key={player.userId}>
              <strong>#{index + 1} {player.name}</strong>
              <span>{player.totalPoints} points</span>
              <small>
                Correct: {player.correctPredictions} / {player.predictionsMade}
              </small>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default PredictionPanel;
