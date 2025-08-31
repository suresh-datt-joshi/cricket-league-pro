// client/src/pages/TeamDetailsPage.jsx

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../App.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

function TeamDetailsPage() {
  const { teamId } = useParams();
  const navigate = useNavigate();
  const [team, setTeam] = useState(null);
  const [newPlayer, setNewPlayer] = useState({ name: '', role: 'Batsman', bowlingStyle: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // --- NEW: State for managing captain and vice-captain selections ---
  const [captainId, setCaptainId] = useState('');
  const [viceCaptainId, setViceCaptainId] = useState('');

  const fetchTeamDetails = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/teams/${teamId}`);
      setTeam(response.data);
      // --- NEW: Pre-fill the state with current captain/vice-captain ---
      const currentCaptain = response.data.players.find(p => p.isCaptain);
      const currentViceCaptain = response.data.players.find(p => p.isViceCaptain);
      setCaptainId(currentCaptain?._id || '');
      setViceCaptainId(currentViceCaptain?._id || '');

    } catch (err) {
      console.error("Error fetching team details:", err);
      setError("Failed to load team details.");
    } finally {
      setLoading(false);
    }
  }, [teamId]);

  useEffect(() => {
    fetchTeamDetails();
  }, [fetchTeamDetails]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewPlayer({ ...newPlayer, [name]: value });
  };

  const handleCreatePlayer = async (e) => {
    e.preventDefault();
    try {
      const playerResponse = await axios.post(`${API_URL}/players`, newPlayer);
      const teamResponse = await axios.post(`${API_URL}/teams/${teamId}/players`, { playerId: playerResponse.data._id });
      setTeam(teamResponse.data);
      setNewPlayer({ name: '', role: 'Batsman', bowlingStyle: '' });
      setError('');
    } catch (err) {
      console.error('Error creating player:', err);
      setError(err.response?.data?.msg || 'Failed to create player.');
    }
  };

  // --- NEW: Handler to remove a player from the team ---
  const handleRemovePlayer = async (playerId) => {
    if (window.confirm('Are you sure you want to remove this player from the team?')) {
        try {
            const response = await axios.delete(`${API_URL}/teams/${teamId}/players/${playerId}`);
            setTeam(response.data);
        } catch (err) {
            alert('Failed to remove player.');
        }
    }
  };

  // --- NEW: Handler to delete the entire team ---
  const handleDeleteTeam = async () => {
    if (window.confirm('Are you sure you want to PERMANENTLY DELETE this team? This action cannot be undone.')) {
        try {
            await axios.delete(`${API_URL}/teams/${teamId}`);
            alert('Team deleted successfully.');
            navigate('/teams');
        } catch (err) {
            alert(err.response?.data?.msg || 'Failed to delete team.');
        }
    }
  };

  // --- NEW: Handler to save captain and vice-captain roles ---
  const handleSaveRoles = async (e) => {
    e.preventDefault();
    if (captainId === viceCaptainId && captainId !== '') {
        alert('Captain and Vice-Captain cannot be the same person.');
        return;
    }
    try {
        const response = await axios.put(`${API_URL}/teams/${teamId}/roles`, { captainId, viceCaptainId });
        setTeam(response.data);
        alert('Roles updated successfully!');
    } catch (err) {
        alert('Failed to update roles.');
    }
  };

  if (loading) return <div className="page-container"><p>Loading team details...</p></div>;
  if (error) return <div className="page-container"><p className="error-message">{error}</p></div>;
  if (!team) return <div className="page-container"><p>Team not found.</p></div>;

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>{team.teamName}</h1>
        <Link to="/teams" className="back-link">← Back to All Teams</Link>
      </header>

      {/* --- UPDATED: Player Roster with Remove Button --- */}
      <div className="card">
        <h2>Player Roster</h2>
        <div className="player-list">
          {team.players.length > 0 ? (
            team.players.map(player => (
              <div key={player._id} className="player-list-item-management">
                <div>
                  {player.name} - <span className="player-role">{player.role}</span>
                  {player.isCaptain && <span className="role-tag captain">C</span>}
                  {player.isViceCaptain && <span className="role-tag vice-captain">VC</span>}
                </div>
                <button onClick={() => handleRemovePlayer(player._id)} className="remove-player-btn">Remove</button>
              </div>
            ))
          ) : (
            <p>No players have been added to this team yet.</p>
          )}
        </div>
      </div>
      
      {/* --- NEW: Form to set Captain and Vice-Captain --- */}
      {team.players.length > 0 && (
        <div className="card">
            <h2>Team Roles</h2>
            <form onSubmit={handleSaveRoles} className="roles-form">
                <div className="form-group">
                    <label>Captain</label>
                    <select value={captainId} onChange={(e) => setCaptainId(e.target.value)}>
                        <option value="">None</option>
                        {team.players.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                    </select>
                </div>
                <div className="form-group">
                    <label>Vice-Captain</label>
                    <select value={viceCaptainId} onChange={(e) => setViceCaptainId(e.target.value)}>
                        <option value="">None</option>
                        {team.players.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                    </select>
                </div>
                <button type="submit" className="action-button">Save Roles</button>
            </form>
        </div>
      )}

      {/* --- UPDATED: Add New Player form --- */}
      <div className="card">
        <h2>Add New Player</h2>
        <form onSubmit={handleCreatePlayer} className="player-form">
          <input type="text" name="name" value={newPlayer.name} onChange={handleInputChange} placeholder="Player Name" required />
          <select name="role" value={newPlayer.role} onChange={handleInputChange}>
            <option value="Batsman">Batsman</option>
            <option value="Bowler">Bowler</option>
            <option value="All-Rounder">All-Rounder</option>
            <option value="Wicket-Keeper">Wicket-Keeper</option>
          </select>
          {newPlayer.role === 'Bowler' && (
            <select name="bowlingStyle" value={newPlayer.bowlingStyle} onChange={handleInputChange}>
              <option value="">Select Bowling Style</option>
              <option value="Fast">Fast</option>
              <option value="Medium-Pace">Medium-Pace</option>
              <option value="Spin">Spin</option>
            </select>
          )}
          <button type="submit" className="action-button">Add Player</button>
        </form>
      </div>
      
      {/* --- NEW: Danger Zone for Deleting Team --- */}
      <div className="card danger-zone">
          <h2>Danger Zone</h2>
          <div className="danger-zone-content">
            <p>Permanently delete this team and all of its data. This action cannot be undone.</p>
            <button onClick={handleDeleteTeam} className="delete-team-btn">Delete This Team</button>
          </div>
      </div>
    </div>
  );
}

export default TeamDetailsPage;