// client/src/pages/LiveMatchesPage.jsx

import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import '../App.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

// --- Toss Selection Modal Component ---
function TossModal({ match, onClose, onSave }) {
  const [tossWinner, setTossWinner] = useState('');
  const [tossDecision, setTossDecision] = useState('bat');

  const handleSave = () => {
    if (!tossWinner) {
      alert('Please select the toss winner.');
      return;
    }
    onSave(match._id, tossWinner, tossDecision);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-content">
        <h2>Toss Details for {match.matchName}</h2>
        <div className="toss-form">
          <label>Who won the toss?</label>
          <select value={tossWinner} onChange={(e) => setTossWinner(e.target.value)}>
            <option value="">Select Team</option>
            <option value={match.teamA._id}>{match.teamA.teamName}</option>
            <option value={match.teamB._id}>{match.teamB.teamName}</option>
          </select>
          <label>What did they choose?</label>
          <div className="decision-buttons">
            <button onClick={() => setTossDecision('bat')} className={tossDecision === 'bat' ? 'active' : ''}>Bat</button>
            <button onClick={() => setTossDecision('bowl')} className={tossDecision === 'bowl' ? 'active' : ''}>Bowl</button>
          </div>
        </div>
        <div className="modal-actions">
          <button onClick={onClose} className="cancel-btn">Cancel</button>
          <button onClick={handleSave} className="action-button">Save</button>
        </div>
      </div>
    </div>
  );
}

// --- ScorecardTabs component (UPDATED) ---
function ScorecardTabs({ match }) {
  const [activeTab, setActiveTab] = useState(match.teamA._id);
  
  const teamA_Inning = match.innings.find(inn => String(inn.battingTeam) === String(match.teamA._id));
  const teamB_Inning = match.innings.find(inn => String(inn.battingTeam) === String(match.teamB._id));

  const formatDismissal = (wicket) => {
    const bowler = wicket.bowlerId?.name || '';
    const fielder = wicket.fielderId?.name || '';

    switch (wicket.dismissalType) {
      case 'Caught':
        return `c ${fielder} b ${bowler}`;
      case 'Stumped':
        return `st ${fielder} b ${bowler}`;
      case 'Run Out':
        return `run out (${fielder})`;
      case 'Bowled':
      case 'LBW':
      case 'Hit Wicket':
        return `b ${bowler}`;
      default:
        return wicket.dismissalType || '';
    }
  };

  const renderScorecard = (inning, teamName) => {
    if (!inning) {
      return <p className="no-inning-data">{teamName} has not batted yet.</p>;
    }

    const calculateEconomy = (runs, overs, balls) => {
      const totalBalls = (overs || 0) * 6 + (balls || 0);
      if (totalBalls === 0) return '0.00';
      return ((runs / totalBalls) * 6).toFixed(2);
    };

    return (
      <div className="scorecard-content">
        <h4>Batting</h4>
        <table className="scorecard-table">
          <thead>
            {/* --- ✅ START: Updated Code --- */}
            <tr>
              <th>Batter</th>
              <th>Runs</th>
              <th>Balls</th>
              <th>4s</th>
              <th>6s</th>
              <th>SR</th>
            </tr>
            {/* --- ✅ END: Updated Code --- */}
          </thead>
          <tbody>
            {inning.battingPerformances.map(p => (
              <tr key={p.playerId._id}>
                <td>{p.playerId.name}{p.isOut ? '' : '*'}</td>
                <td>{p.runs}</td>
                <td>{p.balls}</td>
                {/* --- ✅ START: Updated Code --- */}
                <td>{p.fours || 0}</td>
                <td>{p.sixes || 0}</td>
                {/* --- ✅ END: Updated Code --- */}
                <td>{p.balls > 0 ? ((p.runs / p.balls) * 100).toFixed(2) : '0.00'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h4>Bowling</h4>
        <table className="scorecard-table bowling-table">
          <thead>
            <tr><th>Bowler</th><th>Overs</th><th>Runs</th><th>Wickets</th><th>Econ</th></tr>
          </thead>
          <tbody>
            {inning.bowlingPerformances.map(p => (
              <tr key={p.playerId._id}>
                <td>{p.playerId.name}</td>
                <td>{p.overs || 0}.{p.balls || 0}</td>
                <td>{p.runsConceded}</td>
                <td>{p.wickets}</td>
                <td>{calculateEconomy(p.runsConceded, p.overs, p.balls)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {inning.fallOfWickets && inning.fallOfWickets.length > 0 && (
          <>
            <h4>Fall of Wickets</h4>
            <div className="fow-section">
              {inning.fallOfWickets.map(wicket => (
                <div key={wicket.wicketNumber} className="fow-item">
                  <span><strong>{wicket.playerId?.name || ''}</strong> – {formatDismissal(wicket)}</span>
                  <span>{wicket.score}/{wicket.wicketNumber} ({wicket.overs.toFixed(1)})</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="scorecard-tabs-container">
      <div className="scorecard-tabs">
        <button onClick={() => setActiveTab(match.teamA._id)} className={activeTab === match.teamA._id ? 'active' : ''}>
          {match.teamA.teamName} Innings
        </button>
        <button onClick={() => setActiveTab(match.teamB._id)} className={activeTab === match.teamB._id ? 'active' : ''}>
          {match.teamB.teamName} Innings
        </button>
      </div>
      {activeTab === match.teamA._id ? renderScorecard(teamA_Inning, match.teamA.teamName) : renderScorecard(teamB_Inning, match.teamB.teamName)}
    </div>
  );
}


function LiveMatchesPage() {
  const [liveMatches, setLiveMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isTossModalOpen, setIsTossModalOpen] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const isInitialLoad = useRef(true);

  const fetchLiveMatches = async () => {
    if (isInitialLoad.current) setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/matches?status=live`);
      setLiveMatches(response.data);
      setError('');
    } catch (err) {
      setError('Failed to load live matches.');
    } finally {
      if (isInitialLoad.current) {
        setLoading(false);
        isInitialLoad.current = false;
      }
    }
  };

  useEffect(() => {
    fetchLiveMatches();
    const interval = setInterval(fetchLiveMatches, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleOpenTossModal = (match) => { setSelectedMatch(match); setIsTossModalOpen(true); };
  const handleUpdateToss = async (matchId, tossWinner, tossDecision) => {
    try {
      const response = await axios.put(`${API_URL}/matches/${matchId}/toss`, { tossWinner, tossDecision });
      setLiveMatches(liveMatches.map(m => m._id === matchId ? response.data : m));
      setIsTossModalOpen(false);
    } catch (err) {
      alert('Failed to update toss information.');
    }
  };

  // --- ✅ START: New function to terminate a match ---
  const handleTerminateMatch = async (matchId) => {
    if (window.confirm('Are you sure you want to terminate this match? This action cannot be undone.')) {
        try {
            await axios.delete(`${API_URL}/matches/${matchId}`);
            setLiveMatches(prevMatches => prevMatches.filter(m => m._id !== matchId));
        } catch (err) {
            alert('Failed to terminate the match.');
        }
    }
  };
  // --- ✅ END: New function to terminate a match ---

  const getTossInfo = (match) => {
    if (!match.tossWinner) return null;
    const winner = [match.teamA, match.teamB].find(t => String(t._id) === String(match.tossWinner));
    return `${winner?.teamName || ''} won the toss and chose to ${match.tossDecision}.`;
  };

  const getWinnerInfo = (match) => {
    if (match.status !== 'completed') return "";
    if (!match.winner) return "Match Tied";
    return `${match.winner.teamName} won the match`;
  };
  
  return (
    <div className="page-container">
      {isTossModalOpen && <TossModal match={selectedMatch} onClose={() => setIsTossModalOpen(false)} onSave={handleUpdateToss} />}
      <header className="page-header"><h1>Live Matches</h1></header>
      <div className="live-matches-container">
        {error && <p className="error-message">{error}</p>}
        {loading ? <p>Searching for live matches...</p> : liveMatches.length > 0 ? (
          liveMatches.map(match => {
            const teamA_Inning = match.innings.find(inn => String(inn.battingTeam) === String(match.teamA._id));
            const teamB_Inning = match.innings.find(inn => String(inn.battingTeam) === String(match.teamB._id));

            let teamA_ScoreText = teamA_Inning ? `${teamA_Inning.score}/${teamA_Inning.wickets} (${teamA_Inning.oversBowled.toFixed(1)})` : 'Yet to bat';
            let teamB_ScoreText = teamB_Inning ? `${teamB_Inning.score}/${teamB_Inning.wickets} (${teamB_Inning.oversBowled.toFixed(1)})` : 'Yet to bat';
            
            if (match.tossWinner && match.innings.length === 0) {
              const tossWinnerIsTeamA = String(match.tossWinner) === String(match.teamA._id);
              const teamABatsFirst = (tossWinnerIsTeamA && match.tossDecision === 'bat') || (!tossWinnerIsTeamA && match.tossDecision === 'bowl');
              
              if (teamABatsFirst) {
                teamA_ScoreText = '0/0 (0.0)';
              } else {
                teamB_ScoreText = '0/0 (0.0)';
              }
            }
            
            const isCompleted = match.status === 'completed';

            return (
              <div key={match._id} className="live-match-card-wrapper">
                 {/* --- ✅ START: Added Terminate Button --- */}
                {!isCompleted && (
                    <button 
                        onClick={() => handleTerminateMatch(match._id)} 
                        className="terminate-button" 
                        title="Terminate Match">
                        &times;
                    </button>
                )}
                 {/* --- ✅ END: Added Terminate Button --- */}
                <Link to={isCompleted ? '#' : `/scoring/${match._id}`} className="live-match-card-link" style={{ pointerEvents: isCompleted ? 'none' : 'auto' }}>
                  <div className="live-match-card">
                    <div className="live-match-header">
                      <div className="live-match-title">
                        {isCompleted ? (
                          <span style={{ color: '#FFBF00' }}>● FINISHED</span>
                        ) : (
                          <span>● LIVE</span>
                        )}
                        <h4>{match.matchName}</h4>
                      </div>
                      <span className="match-overs">{match.overs} Overs</span>
                    </div>
                    <div className="live-match-body">
                      <div className="team-score">
                        <span className="team-name">{match.teamA.teamName}</span>
                        <span className="score">{teamA_ScoreText}</span>
                      </div>
                      <div className="team-score">
                        <span className="team-name">{match.teamB.teamName}</span>
                        <span className="score">{teamB_ScoreText}</span>
                      </div>
                    </div>
                  </div>
                </Link>
                <div className="live-match-footer">
                  {isCompleted ? (
                    <p className="toss-info" style={{ backgroundColor: '#4CAF50', color: 'white' }}>{getWinnerInfo(match)}</p>
                  ) : match.tossWinner ? (
                    <p className="toss-info">{getTossInfo(match)}</p>
                  ) : (
                    <button onClick={() => handleOpenTossModal(match)} className="set-toss-button">Set Toss</button>
                  )}
                </div>
                {match.innings && match.innings.length > 0 && <ScorecardTabs match={match} />}
              </div>
            );
          })
        ) : (
          <div className="card"><p>There are no live matches at the moment.</p></div>
        )}
      </div>
    </div>
  );
}

export default LiveMatchesPage;