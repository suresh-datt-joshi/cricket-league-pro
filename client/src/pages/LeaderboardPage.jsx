// client/src/pages/LeaderboardPage.jsx

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../App.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

function LeaderboardPage() {
  const [leaderboardData, setLeaderboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('batsmen'); // 'batsmen', 'bowlers', 'boundaries'

  useEffect(() => {
    const fetchLeaderboardData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${API_URL}/stats/leaderboard`);
        setLeaderboardData(response.data);
        setError('');
      } catch (err) {
        console.error('Error fetching leaderboard data:', err);
        setError('Failed to load leaderboard data.');
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboardData();
  }, []);
  
  const renderBatsmenTable = () => (
    <div className="table-container">
        <table className="leaderboard-table-detailed">
            <thead>
                <tr>
                    <th>Player</th>
                    <th>Mat</th>
                    <th>Inns</th>
                    <th>Runs</th>
                    <th>HS</th>
                    <th>Avg</th>
                    <th>SR</th>
                    <th>100s</th>
                    <th>50s</th>
                    <th>4s</th>
                    <th>6s</th>
                </tr>
            </thead>
            <tbody>
                {leaderboardData?.battingLeaderboard.map((player, index) => (
                    <tr key={player.playerId}>
                        <td><strong>{index + 1}.</strong> {player.name}</td>
                        <td>{player.matchesPlayed}</td>
                        <td>{player.inningsPlayed}</td>
                        <td>{player.totalRuns}</td>
                        <td>{player.highestScore}</td>
                        <td>{player.battingAverage.toFixed(2)}</td>
                        <td>{player.strikeRate.toFixed(2)}</td>
                        <td>{player.hundreds}</td>
                        <td>{player.fifties}</td>
                        <td>{player.fours}</td>
                        <td>{player.sixes}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
  );

  const renderBowlersTable = () => (
    <div className="table-container">
        <table className="leaderboard-table-detailed">
            <thead>
                <tr>
                    <th>Player</th>
                    <th>Mat</th>
                    <th>Inns</th>
                    <th>Wkts</th>
                    <th>BBI</th>
                    <th>Avg</th>
                    <th>Econ</th>
                    <th>SR</th>
                    <th>4W</th>
                    <th>5W</th>
                </tr>
            </thead>
            <tbody>
                {leaderboardData?.bowlingLeaderboard.map((player, index) => (
                    <tr key={player.playerId}>
                        <td><strong>{index + 1}.</strong> {player.name}</td>
                        <td>{player.matchesPlayed}</td>
                        <td>{player.inningsBowled}</td>
                        <td>{player.totalWickets}</td>
                        <td>{player.bestBowling}</td>
                        <td>{player.bowlingAverage.toFixed(2)}</td>
                        <td>{player.economyRate.toFixed(2)}</td>
                        <td>{player.bowlingStrikeRate.toFixed(2)}</td>
                        <td>{player.fourWicketHauls}</td>
                        <td>{player.fiveWicketHauls}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
  );

  const renderBoundariesSection = () => {
    const sortedBySixes = [...leaderboardData?.battingLeaderboard].sort((a,b) => b.sixes - a.sixes);
    const sortedByFours = [...leaderboardData?.battingLeaderboard].sort((a,b) => b.fours - a.fours);
    return (
        <div className="boundaries-container">
            <div className="boundary-leaderboard">
                <h3>Most Sixes</h3>
                <ul>
                    {sortedBySixes.slice(0, 10).map((player, index) => (
                        <li key={player.playerId}>
                            <span><strong>{index + 1}.</strong> {player.name}</span>
                            <span>{player.sixes}</span>
                        </li>
                    ))}
                </ul>
            </div>
            <div className="boundary-leaderboard">
                <h3>Most Fours</h3>
                <ul>
                    {sortedByFours.slice(0, 10).map((player, index) => (
                        <li key={player.playerId}>
                            <span><strong>{index + 1}.</strong> {player.name}</span>
                            <span>{player.fours}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Leaderboard</h1>
      </header>

      <div className="card">
        <div className="leaderboard-tabs">
          <button onClick={() => setActiveTab('batsmen')} className={activeTab === 'batsmen' ? 'active' : ''}>Top Batsmen</button>
          <button onClick={() => setActiveTab('bowlers')} className={activeTab === 'bowlers' ? 'active' : ''}>Top Bowlers</button>
          <button onClick={() => setActiveTab('boundaries')} className={activeTab === 'boundaries' ? 'active' : ''}>Top Boundary Hitters</button>
        </div>

        {error && <p className="error-message">{error}</p>}
        {loading ? <p>Calculating statistics...</p> : (
            <div className="leaderboard-content">
                {activeTab === 'batsmen' && renderBatsmenTable()}
                {activeTab === 'bowlers' && renderBowlersTable()}
                {activeTab === 'boundaries' && renderBoundariesSection()}
            </div>
        )}
      </div>
    </div>
  );
}

export default LeaderboardPage;