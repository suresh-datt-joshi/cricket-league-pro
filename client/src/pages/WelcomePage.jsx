// client/src/pages/WelcomePage.jsx

import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';

// Simple SVG Logo for the app
const CricketLogo = () => (
  <svg width="100" height="100" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="100" cy="100" r="90" stroke="#FFF" strokeWidth="10"/>
    <path d="M60 150L140 50" stroke="#E74C3C" strokeWidth="12" strokeLinecap="round"/>
    <circle cx="100" cy="100" r="15" fill="#E74C3C"/>
  </svg>
);

function WelcomePage() {
  const navigate = useNavigate();

  const handleLeagueOn = () => {
    // We will navigate to the main dashboard layout
    navigate('/upcoming'); 
  };

  return (
    <div className="welcome-container">
      <div className="welcome-content">
        <div className="logo-animation">
          <CricketLogo />
        </div>
        <h1 className="app-title">Cricket League Pro</h1>
        <p className="app-description">
          The ultimate platform to manage your cricket league. Track teams, players, matches, and dominate the leaderboard.
        </p>
        <button className="league-on-button" onClick={handleLeagueOn}>
          League On
        </button>
      </div>
    </div>
  );
}

export default WelcomePage;
