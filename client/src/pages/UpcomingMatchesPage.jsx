// client/src/pages/UpcomingMatchesPage.jsx

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { format, formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import '../App.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

function UpcomingMatchesPage() {
  const [matches, setMatches] = useState([]);
  const [teams, setTeams] = useState([]);
  const [liveMatchExists, setLiveMatchExists] = useState(false); // New state to track live match
  const [newMatch, setNewMatch] = useState({
    matchName: '',
    teamA: '',
    teamB: '',
    overs: '',
    matchDate: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch teams, upcoming matches, AND live matches
        const [teamsRes, upcomingRes, liveRes] = await Promise.all([
          axios.get(`${API_URL}/teams`),
          axios.get(`${API_URL}/matches?status=upcoming`),
          axios.get(`${API_URL}/matches?status=live`),
        ]);
        setTeams(teamsRes.data);
        setMatches(upcomingRes.data);
        // Set state to true if any live matches are found
        setLiveMatchExists(liveRes.data.length > 0);
        setError('');
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load page data. Is the server running?');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewMatch({ ...newMatch, [name]: value });
  };

  const handleScheduleMatch = async (e) => {
    e.preventDefault();
    if (newMatch.teamA === newMatch.teamB) {
      alert('Team A and Team B cannot be the same.');
      return;
    }
    try {
      const response = await axios.post(`${API_URL}/matches`, newMatch);
      setMatches([...matches, response.data].sort((a, b) => new Date(a.matchDate) - new Date(b.matchDate)));
      setNewMatch({ matchName: '', teamA: '', teamB: '', overs: '', matchDate: '' });
    } catch (err) {
      console.error('Error scheduling match:', err);
      setError('Failed to schedule match.');
    }
  };

  const handleStartMatch = async (matchId) => {
    try {
      await axios.put(`${API_URL}/matches/${matchId}/start`);
      navigate('/live');
    } catch (err) {
      if (err.response && err.response.data && err.response.data.msg) {
        alert(err.response.data.msg);
      } else {
        setError('Failed to start match.');
      }
    }
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Upcoming Matches</h1>
      </header>

      <div className="card">
        <h2>Schedule a New Match</h2>
        <form onSubmit={handleScheduleMatch} className="match-form-grid">
          <input type="text" name="matchName" value={newMatch.matchName} onChange={handleInputChange} placeholder="Match Name (e.g., Sunday Showdown)" required />
          <input type="number" name="overs" value={newMatch.overs} onChange={handleInputChange} placeholder="Overs" required min="1" />
          <select name="teamA" value={newMatch.teamA} onChange={handleInputChange} required>
            <option value="">Select Team A</option>
            {teams.map(team => <option key={team._id} value={team._id}>{team.teamName}</option>)}
          </select>
          <select name="teamB" value={newMatch.teamB} onChange={handleInputChange} required>
            <option value="">Select Team B</option>
            {teams.map(team => <option key={team._id} value={team._id}>{team.teamName}</option>)}
          </select>
          <input type="datetime-local" name="matchDate" value={newMatch.matchDate} onChange={handleInputChange} required />
          <button type="submit" className="action-button">Schedule Match</button>
        </form>
      </div>

      <div className="card">
        <h2>Scheduled Matches</h2>
        {liveMatchExists && <p className="info-message">A match is currently live. Complete it to start a new one.</p>}
        
        {error && <p className="error-message">{error}</p>}
        {loading ? <p>Loading matches...</p> : (
          <div className="upcoming-matches-list">
            {matches.length > 0 ? matches.map(match => (
              <div key={match._id} className="upcoming-match-card">
                <div className="match-info">
                  <h4>{match.matchName}</h4>
                  <p>{match.teamA?.teamName || 'Team A'} vs {match.teamB?.teamName || 'Team B'}</p>
                  <span>{match.matchDate ? format(new Date(match.matchDate), 'eeee, MMM d, yyyy @ h:mm a') : 'Date not set'}</span>
                </div>
                <div className="match-actions">
                  <p className="countdown">{match.matchDate ? formatDistanceToNow(new Date(match.matchDate), { addSuffix: true }) : ''}</p>
                  <button 
                    onClick={() => handleStartMatch(match._id)} 
                    className="start-match-button"
                    disabled={liveMatchExists}
                  >
                    Start Match
                  </button>
                </div>
              </div>
            )) : <p>No upcoming matches scheduled.</p>}
          </div>
        )}
      </div>
    </div>
  );
}

export default UpcomingMatchesPage;
