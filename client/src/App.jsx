// client/src/App.jsx

import React from 'react';
import { Routes, Route } from 'react-router-dom';
import WelcomePage from './pages/WelcomePage';
import MainLayout from './layouts/MainLayout';
import UpcomingMatchesPage from './pages/UpcomingMatchesPage';
import LiveMatchesPage from './pages/LiveMatchesPage';
import TeamsPage from './pages/TeamsPage';
import LeaderboardPage from './pages/LeaderboardPage';
import TeamDetailsPage from './pages/TeamDetailsPage';
import LiveScoringPage from './pages/LiveScoringPage';
import MatchHighlightsPage from './pages/MatchHighlightsPage'; // Import the new page

function App() {
  return (
    <Routes>
      <Route path="/" element={<WelcomePage />} />
      <Route element={<MainLayout />}>
        <Route path="/upcoming" element={<UpcomingMatchesPage />} />
        <Route path="/live" element={<LiveMatchesPage />} />
        <Route path="/highlights" element={<MatchHighlightsPage />} /> {/* Add the new route */}
        <Route path="/teams" element={<TeamsPage />} />
        <Route path="/teams/:teamId" element={<TeamDetailsPage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/scoring/:matchId" element={<LiveScoringPage />} />
      </Route>
    </Routes>
  );
}

export default App;
