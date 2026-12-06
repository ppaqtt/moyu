import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import Game from "@/pages/Game";
import Collections from "@/pages/Collections";
import UpdateLogPage from "@/pages/UpdateLogPage";
import LeaderboardPage from "@/pages/LeaderboardPage";
import Multiplayer from "@/pages/Multiplayer";
import Settings from "@/pages/Settings";
import CoopZone from "@/pages/CoopZone";
import { useGamepadBridge } from "@/hooks/useGamepad";

export default function App() {
  useGamepadBridge();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/game/:id" element={<Game />} />
        <Route path="/collections" element={<Collections />} />
        <Route path="/coop" element={<CoopZone />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/updates" element={<UpdateLogPage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/multiplayer" element={<Multiplayer />} />
      </Routes>
    </BrowserRouter>
  );
}
