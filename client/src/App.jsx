
import { useState } from "react";
import Auth from "./components/Auth";
import MatchDashboard from "./components/MatchDashboard";
import "./App.css";

function App() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("krikbuzz_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const handleLogout = () => {
    localStorage.removeItem("krikbuzz_token");
    localStorage.removeItem("krikbuzz_user");
    setUser(null);
  };

  if (!user) {
    return <Auth onLogin={setUser} />;
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>🏏 Krikbuzz Live</h1>

        <div className="user-info">
          <span>Welcome, {user.name}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="dashboard">
        <MatchDashboard />
      </main>
    </div>
  );
}

export default App;
