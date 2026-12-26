
import { useEffect, useRef, useState } from "react";
import apiRequest from "../services/api";
import PredictionPanel from "./PredictionPanel";
import ChatPanel from "./ChatPanel";
import AskMatch from "./AskMatch";

const WS_BASE_URL =
  import.meta.env.VITE_WS_URL ||
  (import.meta.env.VITE_API_URL
    ? import.meta.env.VITE_API_URL.replace(/^http/, "ws").replace(/\/api\/?$/, "") + "/ws"
    : "ws://localhost:5000/ws");

function MatchDashboard() {
  const [matches, setMatches] = useState([]);
  const [scoreboard, setScoreboard] = useState(null);
  const [recentBalls, setRecentBalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [connectionStatus, setConnectionStatus] = useState("Connecting...");

  const lastSeq = useRef(0);

  useEffect(() => {
    let active = true;
    let socket = null;
    let reconnectTimer = null;
    let reconnectDelay = 2000;
    let matchId = null;

    const loadScoreboard = async () => {
      const data = await apiRequest(`/matches/${matchId}/score`);
      if (active) setScoreboard(data);
    };

    const connectWebSocket = () => {
      if (!active || !matchId) return;

      setConnectionStatus("Connecting...");

      socket = new WebSocket(
        `${WS_BASE_URL}?matchId=${matchId}&since=${lastSeq.current}`
      );

      socket.onopen = () => {
        reconnectDelay = 2000;
        setConnectionStatus("Connected");
      };

      socket.onmessage = async (event) => {
        try {
          const message = JSON.parse(event.data);

          if (message.type !== "ball") return;
          if (message.seq <= lastSeq.current) return;

          lastSeq.current = message.seq;

          setRecentBalls((previous) =>
            [...previous, message].slice(-12)
          );

          await loadScoreboard();
        } catch (err) {
          console.error("Live update error:", err.message);
        }
      };

      socket.onclose = () => {
        if (!active) return;

        setConnectionStatus("Disconnected. Reconnecting...");

        reconnectTimer = setTimeout(() => {
          connectWebSocket();
        }, reconnectDelay);

        reconnectDelay = Math.min(reconnectDelay * 2, 10000);
      };

      socket.onerror = () => {
        socket.close();
      };
    };

    const initializeDashboard = async () => {
      try {
        const matchData = await apiRequest("/matches");

        if (!active) return;

        setMatches(matchData);

        if (matchData.length === 0) {
          setLoading(false);
          return;
        }

        matchId = matchData[0].matchId;

        const [scoreData, ballData] = await Promise.all([
          apiRequest(`/matches/${matchId}/score`),
          apiRequest(`/matches/${matchId}/balls?since=0`)
        ]);

        if (!active) return;

        setScoreboard(scoreData);

        const sortedBalls = ballData.balls.sort(
          (a, b) => a.seq - b.seq
        );

        setRecentBalls(sortedBalls.slice(-12));

        lastSeq.current = sortedBalls.length
          ? sortedBalls[sortedBalls.length - 1].seq
          : 0;

        setLoading(false);
        connectWebSocket();
      } catch (err) {
        if (active) {
          setError(err.message);
          setLoading(false);
        }
      }
    };

    initializeDashboard();

    return () => {
      active = false;
      clearTimeout(reconnectTimer);

      if (socket) {
        socket.onclose = null;
        socket.close();
      }
    };
  }, []);

  if (loading) {
    return <p className="dashboard-message">Loading live match...</p>;
  }

  if (error) {
    return <p className="dashboard-error">{error}</p>;
  }

  if (!matches.length || !scoreboard) {
    return <p className="dashboard-message">No matches available.</p>;
  }

  const match = scoreboard.match;

  const currentInnings = scoreboard.innings.find(
    (item) => item.innings === match.currentInnings
  );

  const getBallResult = (ball) => {
    if (ball.wicket?.isWicket) return "W";

    if (ball.extras?.type === "wide") return `${ball.runs.total} WD`;
    if (ball.extras?.type === "no-ball") return `${ball.runs.total} NB`;
    if (ball.extras?.type === "bye") return `${ball.runs.total} B`;
    if (ball.extras?.type === "leg-bye") return `${ball.runs.total} LB`;

    return ball.runs.total;
  };

  return (
    <section className="match-dashboard">
      <div className="match-heading">
        <span className="live-indicator">● LIVE</span>
        <h2>{match.name}</h2>
        <p>{match.teamA.name} vs {match.teamB.name}</p>
        <p className="connection-status">
          WebSocket: {connectionStatus}
        </p>
      </div>

      <div className="score-card">
        <div className="team-score">
          <h3>{match.battingTeam}</h3>

          {currentInnings ? (
            <>
              <div className="main-score">
                {currentInnings.runs}/{currentInnings.wickets}
              </div>
              <p>Overs: {currentInnings.overs}</p>
              <p>Run Rate: {currentInnings.runRate}</p>
              <p>Extras: {currentInnings.extras.total}</p>
            </>
          ) : (
            <p>Waiting for innings data...</p>
          )}
        </div>

        <div className="match-status">
          <span>VS</span>
          <p>{match.status.toUpperCase()}</p>
        </div>

        <div className="team-score">
          <h3>{match.bowlingTeam}</h3>
          <p>Bowling</p>
        </div>
      </div>

      <h3 className="innings-title">Recent Deliveries</h3>

      <div className="recent-balls">
        {recentBalls.length === 0 ? (
          <p>No deliveries available.</p>
        ) : (
          recentBalls.map((ball) => (
            <div className="ball-item" key={ball.seq}>
              <span>{ball.innings}.{ball.over}.{ball.ballInOver}</span>
              <strong>{getBallResult(ball)}</strong>
            </div>
          ))
        )}
      </div>

      <h3 className="innings-title">Innings Scorecard</h3>

      {scoreboard.innings.map((innings) => (
        <div className="innings-card" key={innings.innings}>
          <h4>Innings {innings.innings}</h4>
          <p>Score: {innings.runs}/{innings.wickets}</p>
          <p>Overs: {innings.overs}</p>
          <p>Run Rate: {innings.runRate}</p>
        </div>
      ))}

      <PredictionPanel
        matchId={match.matchId}
        scoreboard={scoreboard}
      />

      <AskMatch matchId={match.matchId} />

      <ChatPanel matchId={match.matchId} />
    </section>
  );
}

export default MatchDashboard;
