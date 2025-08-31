// client/src/pages/MatchHighlightsPage.jsx

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import MatchAwards from '../components/MatchAwards';
import '../App.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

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
      if (!inning) return <p className="no-inning-data">{teamName} did not bat.</p>;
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
            <thead><tr><th>Bowler</th><th>Overs</th><th>Runs</th><th>Wickets</th><th>Econ</th></tr></thead>
            <tbody>
              {inning.bowlingPerformances.map(p => (
                <tr key={p.playerId._id}>
                  <td>{p.playerId.name}</td>
                  <td>{p.overs || 0}.{p.balls || 0}</td>
                  <td>{p.runsConceded}</td>
                  <td>{p.wickets}</td>
                  <td>{p.overs > 0 ? (p.runsConceded / p.overs).toFixed(2) : '0.00'}</td>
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
          <button onClick={() => setActiveTab(match.teamA._id)} className={activeTab === match.teamA._id ? 'active' : ''}>{match.teamA.teamName} Innings</button>
          <button onClick={() => setActiveTab(match.teamB._id)} className={activeTab === match.teamB._id ? 'active' : ''}>{match.teamB.teamName} Innings</button>
        </div>
        {activeTab === match.teamA._id ? renderScorecard(teamA_Inning, match.teamA.teamName) : renderScorecard(teamB_Inning, match.teamB.teamName)}
      </div>
    );
}

function MatchHighlightsPage() {
  const [completedMatches, setCompletedMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedMatchId, setExpandedMatchId] = useState(null);

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${API_URL}/matches?statuses=completed,suspended`);
        setCompletedMatches(response.data);
        setError('');
      } catch (err) {
        setError('Failed to load match highlights.');
      } finally {
        setLoading(false);
      }
    };

    fetchMatches();
  }, []);

  const getMatchResultInfo = (match) => {
    if (match.status === 'suspended') {
        return "Match Suspended";
    }
    if (!match.winner) return "Match Tied";
    return `${match.winner.teamName} won the match`;
  };

  const handleToggleDetails = (matchId) => {
    setExpandedMatchId(prevId => (prevId === matchId ? null : matchId));
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Match Highlights</h1>
      </header>
      <div className="highlights-container">
        {error && <p className="error-message">{error}</p>}
        {loading ? <p>Loading highlights...</p> : completedMatches.length > 0 ? (
          completedMatches.map(match => {
            const teamA_Inning = match.innings.find(inn => String(inn.battingTeam) === String(match.teamA._id));
            const teamB_Inning = match.innings.find(inn => String(inn.battingTeam) === String(match.teamB._id));

            return (
              <div key={match._id} className="highlight-card" onClick={() => handleToggleDetails(match._id)}>
                <div className="highlight-header">
                  <h4>{match.matchName}</h4>
                  <span>{format(new Date(match.matchDate), 'MMM d, yyyy')}</span>
                </div>
                <div className="highlight-body">
                  <div className="team-score">
                    <span className="team-name">{match.teamA.teamName}</span>
                    <span className="score">{teamA_Inning ? `${teamA_Inning.score}/${teamA_Inning.wickets}` : 'DNB'}</span>
                  </div>
                  <div className="team-score">
                    <span className="team-name">{match.teamB.teamName}</span>
                    <span className="score">{teamB_Inning ? `${teamB_Inning.score}/${teamB_Inning.wickets}` : 'DNB'}</span>
                  </div>
                </div>
                <div className="highlight-footer" style={{ backgroundColor: match.status === 'suspended' ? '#f0ad4e' : 'var(--primary-green)' }}>
                  <p>{getMatchResultInfo(match)}</p>
                </div>
                <div className={`match-details-collapsible ${expandedMatchId === match._id ? 'expanded' : ''}`}>
                    <ScorecardTabs match={match} />
                    {match.status === 'completed' && <MatchAwards awards={match.awards} />}
                </div>
              </div>
            );
          })
        ) : (
          <div className="card"><p>No completed or suspended matches found.</p></div>
        )}
      </div>
    </div>
  );
}

export default MatchHighlightsPage;