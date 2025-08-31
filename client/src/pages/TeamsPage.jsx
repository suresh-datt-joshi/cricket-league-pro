// client/src/pages/TeamsPage.jsx

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom'; // Make sure Link is imported
import axios from 'axios';
import '../App.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

function TeamsPage() {
  const [teams, setTeams] = useState([]);
  const [newTeamName, setNewTeamName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTeams = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${API_URL}/teams`);
        setTeams(response.data);
        setError('');
      } catch (err) {
        console.error('Error fetching teams:', err);
        setError('Failed to fetch teams. Is the server running?');
      } finally {
        setLoading(false);
      }
    };
    fetchTeams();
  }, []);

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (!newTeamName.trim()) {
      alert('Please enter a team name.');
      return;
    }
    try {
      const response = await axios.post(`${API_URL}/teams`, { teamName: newTeamName });
      setTeams([...teams, response.data]);
      setNewTeamName('');
    } catch (err) {
      setError('Failed to create team. Does it already exist?');
    }
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Team Management</h1>
      </header>

      <div className="card">
        <h2>Create New Team</h2>
        <form onSubmit={handleCreateTeam} className="form-layout">
          <input
            type="text"
            value={newTeamName}
            onChange={(e) => setNewTeamName(e.target.value)}
            placeholder="Enter New Team Name"
            required
          />
          <button type="submit" className="action-button">Create Team</button>
        </form>
      </div>

      <div className="card">
        <h2>All Teams</h2>
        {error && <p className="error-message">{error}</p>}
        {loading ? (
          <p>Loading teams...</p>
        ) : (
          <div className="teams-grid">
            {teams.map((team) => (
              // FIX: Wrap the team card in a Link component
              <Link to={`/teams/${team._id}`} key={team._id} className="team-card-link">
                <div className="team-card">
                  <h3>{team.teamName}</h3>
                  <p>{team.players.length} Players</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default TeamsPage;
