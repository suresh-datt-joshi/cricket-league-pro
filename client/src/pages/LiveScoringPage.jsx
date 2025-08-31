// client/src/pages/LiveScoringPage.jsx

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../App.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

// --- Reusable Modal Components ---
function PlayerSelectionModal({ players, onSelect, onClose, title, disabledPlayerIds = [] }) {
  const availablePlayers = players.filter(p => !disabledPlayerIds.includes(p._id));
  return (
    <div className="modal-backdrop">
      <div className="modal-content">
        <h2>{title}</h2>
        <div className="player-options-grid">
          {availablePlayers.length > 0 ? availablePlayers.map(player => (
            <button key={player._id} onClick={() => onSelect(player)} className="player-option-button">
              {player.name}
            </button>
          )) : <p>No available players</p>}
        </div>
        <button onClick={onClose} className="close-modal-button">Close</button>
      </div>
    </div>
  );
}

function DismissalTypeModal({ onClose, onSelect }) {
  const dismissalTypes = ['Caught', 'Bowled', 'LBW', 'Run Out', 'Stumped', 'Hit Wicket', 'Other'];
  return (
    <div className="modal-backdrop">
      <div className="modal-content">
        <h2>Select Dismissal Type</h2>
        <div className="player-options-grid">
          {dismissalTypes.map(type => (
            <button key={type} onClick={() => onSelect(type)} className="player-option-button">
              {type}
            </button>
          ))}
        </div>
        <button onClick={onClose} className="close-modal-button">Cancel</button>
      </div>
    </div>
  );
}

function RunSelectionModal({ onSelect, onClose, title, runs }) {
  return (
    <div className="modal-backdrop">
      <div className="modal-content">
        <h2>{title}</h2>
        <div className="player-options-grid">
          {runs.map(run => (
            <button key={run} onClick={() => onSelect(run)} className="player-option-button">
              {run}
            </button>
          ))}
        </div>
        <button onClick={onClose} className="close-modal-button">Cancel</button>
      </div>
    </div>
  );
}

// --- ✅ START: New Password Modal Component ---
function PasswordModal({ onSubmit }) {
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(password);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-content password-modal-content">
        <h2>Umpire Authentication</h2>
        <form onSubmit={handleSubmit} className="password-form">
          <p>Please enter the match password to continue.</p>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="password-input"
            placeholder="HH:MM:SDJ"
            autoFocus
          />
          <button type="submit" className="password-submit-btn">
            Enter
          </button>
        </form>
      </div>
    </div>
  );
}
// --- ✅ END: New Password Modal Component ---


function SettingsModal({ maxOversPerBowler, setMaxOversPerBowler, totalMatchOvers, onClose, handleUndo, undosLeft, historyLength, handleSuspend }) {
    const maxAllowed = Math.floor(totalMatchOvers / 2) || 1;
    return (
      <div className="modal-backdrop">
        <div className="modal-content">
          <h2>Match Settings</h2>
          <div className="settings-form">
            <label>Max Overs per Bowler</label>
            <input
              type="number"
              value={maxOversPerBowler}
              onChange={(e) => {
                const value = parseInt(e.target.value, 10);
                if (value > 0 && value <= maxAllowed) {
                  setMaxOversPerBowler(value);
                }
              }}
              max={maxAllowed}
            />
            <p className="setting-info">Max allowed for this match: {maxAllowed} overs</p>
          </div>
          
          <div className="settings-form">
              <label>Undo Last Ball</label>
              <button onClick={handleUndo} className="undo-button-modal" disabled={historyLength === 0 || undosLeft === 0}>
                  Undo ({undosLeft} left this over)
              </button>
              {/* --- ✅ START: Updated Undo Rule Text --- */}
              <p className="setting-info">You can undo up to 3 times per over.</p>
              {/* --- ✅ END: Updated Undo Rule Text --- */}
          </div>
  
          <div className="settings-form">
              <label>Suspend Match</label>
              <button onClick={handleSuspend} className="suspend-button-modal">
                  Suspend Match
              </button>
              <p className="setting-info">This will end the match immediately. It will appear in highlights.</p>
          </div>

          <button onClick={onClose} className="close-modal-button">Done</button>
        </div>
      </div>
    );
}

function InningOrMatchOverDisplay({ type = 'Innings' }) {
    return (
        <div className="innings-over-overlay">
            <div className="innings-over-content">
                <h2>{type} Over</h2>
            </div>
        </div>
    );
}


function LiveScoringPage() {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  const [inningNumber, setInningNumber] = useState(1);
  const [battingTeam, setBattingTeam] = useState(null);
  const [bowlingTeam, setBowlingTeam] = useState(null);

  const [score, setScore] = useState(0);
  const [wickets, setWickets] = useState(0);
  const [overs, setOvers] = useState(0);
  const [balls, setBalls] = useState(0);
  const [isInningsOver, setIsInningsOver] = useState(false);
  const [isMatchOver, setIsMatchOver] = useState(false);
  const [targetScore, setTargetScore] = useState(null);

  const [striker, setStriker] = useState(null);
  const [nonStriker, setNonStriker] = useState(null);
  const [bowler, setBowler] = useState(null);
  const [battingPerformances, setBattingPerformances] = useState([]);
  const [bowlingPerformances, setBowlingPerformances] = useState([]);
  const [fallOfWickets, setFallOfWickets] = useState([]);
  
  const [isFreeHit, setIsFreeHit] = useState(false);
  const [bouncersInOver, setBouncersInOver] = useState(0);

  const [isPlayerModalOpen, setIsPlayerModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [playerToSelect, setPlayerToSelect] = useState('');
  const [maxOversPerBowler, setMaxOversPerBowler] = useState(4);
  
  const [isDismissalModalOpen, setIsDismissalModalOpen] = useState(false);
  const [batterOut, setBatterOut] = useState(null);
  const [selectedDismissalType, setSelectedDismissalType] = useState(null);
  const [isFielderModalOpen, setIsFielderModalOpen] = useState(false);

  const [isRunModalOpen, setIsRunModalOpen] = useState(false);
  const [runModalConfig, setRunModalConfig] = useState({ title: '', runs: [], extraType: null });

  const [history, setHistory] = useState([]);
  const [undosLeft, setUndosLeft] = useState(3);

  useEffect(() => {
    const fetchMatchDetails = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${API_URL}/matches/${matchId}`);
        setMatch(response.data);
        setIsPasswordModalOpen(true); // Open the modal after fetching data
      } catch (err) {
        setError("Failed to load match details.");
        navigate('/live');
      } finally {
        setLoading(false);
      }
    };
    fetchMatchDetails();
  }, [matchId, navigate]);

  const handlePasswordSubmit = (enteredPassword) => {
    const formatDateToPassword = (dateString) => {
        const date = new Date(dateString);
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${hours}:${minutes}SDJ`;
    };

    const correctPassword = formatDateToPassword(match.matchDate);

    if (enteredPassword !== correctPassword) {
        alert("Incorrect password. Redirecting to live view.");
        navigate('/live');
        return;
    }
    
    setIsAuthenticated(true);
    setIsPasswordModalOpen(false);

    // Setup match state after successful authentication
    setMaxOversPerBowler(Math.floor(match.overs / 2) || 1);
    
    if (match.status === 'completed') {
        setIsMatchOver(true);
        return;
    }

    if (match.innings.length === 1) {
        setInningNumber(2);
        const firstInning = match.innings[0];
        setTargetScore(firstInning.score + 1);
        const teamAIsFirstInningBatter = String(firstInning.battingTeam) === String(match.teamA._id);
        setBattingTeam(teamAIsFirstInningBatter ? match.teamB : match.teamA);
        setBowlingTeam(teamAIsFirstInningBatter ? match.teamA : match.teamB);
        setFallOfWickets([]);
        setScore(0); setWickets(0); setOvers(0); setBalls(0);
        setBattingPerformances([]); setBowlingPerformances([]);
    } else {
        setInningNumber(1);
        if (match.tossWinner && match.teamA && match.teamB) {
          const tossWinnerIsTeamA = String(match.tossWinner) === String(match.teamA._id);
          if ((tossWinnerIsTeamA && match.tossDecision === 'bat') || (!tossWinnerIsTeamA && match.tossDecision === 'bowl')) {
            setBattingTeam(match.teamA);
            setBowlingTeam(match.teamB);
          } else {
            setBattingTeam(match.teamB);
            setBowlingTeam(match.teamA);
          }
        }
    }
    setError('');
  };

  const saveScorecard = useCallback(async (currentState) => {
    if (!battingTeam || !bowlingTeam) return; 
    try {
        await axios.put(`${API_URL}/matches/${matchId}/score`, {
            inningNumber,
            battingTeam: battingTeam._id,
            bowlingTeam: bowlingTeam._id,
            ...currentState,
        });
    } catch (err) {
        console.error("Failed to save scorecard:", err);
        setError("Connection error. Could not save last ball.");
    }
  }, [matchId, inningNumber, battingTeam, bowlingTeam]);
  
  useEffect(() => {
    if (isInningsOver || isMatchOver) {
      const isEndOfMatch = (inningNumber === 2 && isInningsOver) || isMatchOver;
      
      if(isEndOfMatch && !isMatchOver){
         setIsMatchOver(true);
      }
      
      const timer = setTimeout(() => {
        navigate('/live');
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [isInningsOver, isMatchOver, navigate, inningNumber]);

  const saveCurrentState = () => {
    const currentState = {
      score, wickets, overs, balls, striker, nonStriker, bowler,
      battingPerformances, bowlingPerformances, fallOfWickets, isFreeHit, bouncersInOver,
    };
    setHistory([...history, currentState]);
  };

  const handleUndo = () => {
    if (history.length > 0 && undosLeft > 0) {
      const prevState = history[history.length - 1];
      setScore(prevState.score); setWickets(prevState.wickets); setOvers(prevState.overs);
      setBalls(prevState.balls); setStriker(prevState.striker); setNonStriker(prevState.nonStriker);
      setBowler(prevState.bowler); setBattingPerformances(prevState.battingPerformances);
      setBowlingPerformances(prevState.bowlingPerformances); setFallOfWickets(prevState.fallOfWickets); 
      setIsFreeHit(prevState.isFreeHit); setBouncersInOver(prevState.bouncersInOver);
      setHistory(history.slice(0, -1));
      setUndosLeft(undosLeft - 1);
    }
  };

  const handlePlayerSelect = (player) => {
    const basePerformance = { playerId: player._id, name: player.name, runs: 0, balls: 0, fours: 0, sixes: 0, isOut: false, dismissalType: null, fielderId: null };
    if (playerToSelect === 'striker') {
        const existingPerf = battingPerformances.find(p => p.playerId === player._id);
        setStriker(existingPerf || basePerformance);
    }
    if (playerToSelect === 'nonStriker') {
        const existingPerf = battingPerformances.find(p => p.playerId === player._id);
        setNonStriker(existingPerf || basePerformance);
    }
    if (playerToSelect === 'bowler') {
      const existingPerf = bowlingPerformances.find(p => p.playerId === player._id);
      setBowler(existingPerf || { playerId: player._id, name: player.name, overs: 0, balls: 0, runsConceded: 0, wickets: 0 });
      setBouncersInOver(0);
    }
    setIsPlayerModalOpen(false);
  };
  
  const handleWicket = () => {
      if (!striker || !nonStriker || !bowler) {
        alert("Please select the striker, non-striker, and bowler.");
        return;
      }
      setBatterOut(striker);
      setIsDismissalModalOpen(true);
  };
  
  const handleDismissalSelect = (type) => {
    setSelectedDismissalType(type);
    setIsDismissalModalOpen(false);
    if (['Caught', 'Run Out', 'Stumped'].includes(type)) {
      setIsFielderModalOpen(true);
    } else {
      finalizeWicket(type);
    }
  };

  const handleFielderSelect = (fielder) => {
    setIsFielderModalOpen(false);
    finalizeWicket(selectedDismissalType, fielder);
  };

  const finalizeWicket = (dismissalType, fielder = null) => {
    if (isInningsOver) return;
    saveCurrentState();

    let newWickets = wickets + 1;
    let newBowler = { ...bowler };
    let batterToUpdate = { ...batterOut };
    
    batterToUpdate.isOut = true;
    batterToUpdate.balls += 1;
    batterToUpdate.dismissalType = dismissalType;
    batterToUpdate.fielderId = fielder ? fielder._id : null;
    
    newBowler.balls += 1;
    
    const bowlerCreditDismissals = ['Caught', 'Bowled', 'LBW', 'Stumped', 'Hit Wicket'];
    if (bowlerCreditDismissals.includes(dismissalType)) {
        newBowler.wickets += 1;
    }
    
    const updatePerformance = (performances, player) => {
        const existingIndex = performances.findIndex(p => p.playerId === player.playerId);
        if (existingIndex > -1) {
            return performances.map((p, index) => index === existingIndex ? player : p);
        }
        return [...performances, player];
    };
    
    const newBattingPerformances = updatePerformance(battingPerformances, batterToUpdate);
    const newBowlingPerformances = updatePerformance(bowlingPerformances, newBowler);

    let newBalls = balls + 1;
    let newOvers = overs;
    let strikeRotates = false;
    let overJustCompleted = false;
    
    if (newBalls === 6) {
      newOvers += 1;
      newBalls = 0;
      newBowler.overs += 1;
      newBowler.balls = 0;
      setBouncersInOver(0);
      strikeRotates = true;
      setBowler(null);
      overJustCompleted = true;
      setUndosLeft(3); // --- ✅ RESET UNDOS PER OVER ---
    } else {
      setBowler(newBowler);
    }
    
    setWickets(newWickets);
    setBalls(newBalls);
    setOvers(newOvers);
    setBattingPerformances(newBattingPerformances);
    setBowlingPerformances(newBowlingPerformances);

    const fowEvent = {
      playerId: batterToUpdate.playerId,
      dismissalType: dismissalType,
      bowlerId: bowler.playerId,
      fielderId: fielder ? fielder._id : null,
      score: score,
      wicketNumber: newWickets,
      overs: parseFloat(`${newOvers}.${newBalls}`),
    };
    const newFallOfWickets = [...fallOfWickets, fowEvent];
    setFallOfWickets(newFallOfWickets);
    
    if (strikeRotates) {
        setStriker(nonStriker);
        setNonStriker(null);
    } else {
        setStriker(null);
    }

    const endOfOvers = newOvers >= match.overs;
    const allOut = battingTeam && newWickets >= battingTeam.players.length - 1;
    const targetReached = inningNumber === 2 && score >= targetScore;

    if (endOfOvers || allOut || targetReached) {
      setIsInningsOver(true);
    } else {
      if (overJustCompleted) {
          setPlayerToSelect('bowler');
      } else {
          setPlayerToSelect('striker');
      }
      setIsPlayerModalOpen(true);
    }
    
    if (isFreeHit) setIsFreeHit(false);

    saveScorecard({
      score, wickets: newWickets, overs: newOvers, balls: newBalls,
      battingPerformances: newBattingPerformances, 
      bowlingPerformances: newBowlingPerformances,
      fallOfWickets: newFallOfWickets,
    });
    
    setBatterOut(null);
    setSelectedDismissalType(null);
  };
  
  const processBall = (runs, extraType = null) => {
    if (isInningsOver) return;
    if (!striker || !nonStriker || !bowler) {
      alert("Please select the striker, non-striker, and bowler.");
      return;
    }
    saveCurrentState();
    
    let newBalls = balls;
    let newOvers = overs;
    let newScore = score;
    let newStriker = { ...striker };
    let newNonStriker = { ...nonStriker };
    let newBowler = { ...bowler };
    let overJustCompleted = false;

    const runsToAdd = runs + (extraType === 'wide' || extraType === 'noBall' ? 1 : 0);
    newScore += runsToAdd;
    newBowler.runsConceded += runsToAdd;

    if (extraType !== 'wide' && extraType !== 'noBall') {
      newStriker.balls += 1;
      newBowler.balls += 1;
      newBalls += 1;
    }

    if (extraType !== 'bye' && extraType !== 'legBye') {
      newStriker.runs += runs;
      if (runs === 4) newStriker.fours = (newStriker.fours || 0) + 1;
      if (runs === 6) newStriker.sixes = (newStriker.sixes || 0) + 1;
    }
    
    const updatePerformance = (performances, player) => {
        const existingIndex = performances.findIndex(p => p.playerId === player.playerId);
        if (existingIndex > -1) {
            return performances.map((p, index) => index === existingIndex ? player : p);
        }
        return [...performances, player];
    };
    
    const newBattingPerformances = updatePerformance(battingPerformances, newStriker);
    const newBowlingPerformances = updatePerformance(bowlingPerformances, newBowler);
    setBattingPerformances(newBattingPerformances);
    setBowlingPerformances(newBowlingPerformances);
    
    let strikeRotates = (runs === 1 || runs === 3);
    
    if (newBalls === 6) {
      newOvers += 1;
      newBalls = 0;
      newBowler.overs += 1;
      newBowler.balls = 0;
      setBouncersInOver(0);
      strikeRotates = !strikeRotates;
      setBowler(null);
      overJustCompleted = true;
      setUndosLeft(3); // --- ✅ RESET UNDOS PER OVER ---
    }

    setScore(newScore);
    setOvers(newOvers);
    setBalls(newBalls);

    if (strikeRotates) {
      setStriker(newNonStriker);
      setNonStriker(newStriker);
    } else {
      setStriker(newStriker);
    }

    const endOfOvers = newOvers >= match.overs;
    const allOut = battingTeam && wickets >= battingTeam.players.length - 1;
    const targetReached = inningNumber === 2 && newScore >= targetScore;

    if (endOfOvers || allOut || targetReached) {
        setIsInningsOver(true);
    } else {
      if (overJustCompleted) {
        setIsPlayerModalOpen(true);
        setPlayerToSelect('bowler');
      } else {
        setBowler(newBowler);
      }
    }

    if (isFreeHit && extraType !== 'noBall' && extraType !== 'wide') setIsFreeHit(false);
    if (extraType === 'noBall') setIsFreeHit(true);

    saveScorecard({
        score: newScore, wickets, overs: newOvers, balls: newBalls,
        battingPerformances: newBattingPerformances, 
        bowlingPerformances: newBowlingPerformances,
        fallOfWickets: fallOfWickets,
    });
  };

  const handleRunModalSelect = (runs) => {
    processBall(runs, runModalConfig.extraType);
    setIsRunModalOpen(false);
  };

  const handleExtraClick = (type) => {
    if (!striker || !nonStriker || !bowler) {
      alert("Please select the striker, non-striker, and bowler.");
      return;
    }
    const runOptions = [0, 1, 2, 3, 4, 6];
    switch (type) {
      case 'bye':
      case 'legBye':
        setRunModalConfig({
          title: `Select ${type === 'bye' ? 'Bye' : 'Leg Bye'} Runs`,
          runs: runOptions,
          extraType: type,
        });
        setIsRunModalOpen(true);
        break;
      case 'noBall':
        setRunModalConfig({
          title: 'Runs off Bat? (No Ball)',
          runs: runOptions,
          extraType: 'noBall',
        });
        setIsRunModalOpen(true);
        break;
      case 'bouncer':
        const newBouncerCount = bouncersInOver + 1;
        setBouncersInOver(newBouncerCount);
        if (newBouncerCount > 2) {
          alert('3rd Bouncer of the over! This is a No Ball.');
          setRunModalConfig({
            title: 'Runs off Bat? (No Ball)',
            runs: runOptions,
            extraType: 'noBall',
          });
        } else {
          setRunModalConfig({
            title: 'Runs off Bouncer',
            runs: runOptions,
            extraType: null,
          });
        }
        setIsRunModalOpen(true);
        break;
      case 'wide':
          processBall(0, 'wide');
          break;
      default:
        break;
    }
  };

  const handleSuspendMatch = async () => {
    if (window.confirm('Are you sure you want to suspend this match? This action cannot be undone.')) {
        try {
            await axios.put(`${API_URL}/matches/${matchId}/suspend`);
            navigate('/highlights');
        } catch (err) {
            alert('Failed to suspend the match. Please try again.');
        }
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <p>Loading Match...</p>
      </div>
    );
  }
  
  if (!isAuthenticated) {
      return (
          <>
            {isPasswordModalOpen && <PasswordModal onSubmit={handlePasswordSubmit} />}
            <div className="page-container">
                <p>Authenticating...</p>
            </div>
          </>
      )
  }

  if (error) return <div className="page-container"><p className="error-message">{error}</p></div>;
  if (!match || !battingTeam) return <div className="page-container"><p>Match data incomplete. Please set toss winner.</p></div>;

  return (
    <div className="page-container scoring-page-layout">
      {isMatchOver && <InningOrMatchOverDisplay type="Match" />}
      {!isMatchOver && isInningsOver && <InningOrMatchOverDisplay type="Innings" />}
      {isDismissalModalOpen && <DismissalTypeModal onClose={() => setIsDismissalModalOpen(false)} onSelect={handleDismissalSelect} />}
      {isFielderModalOpen && (
        <PlayerSelectionModal
          players={bowlingTeam.players}
          title="Select Fielder"
          onClose={() => setIsFielderModalOpen(false)}
          onSelect={handleFielderSelect}
        />
      )}
      {isRunModalOpen && (
        <RunSelectionModal
          onSelect={handleRunModalSelect}
          onClose={() => setIsRunModalOpen(false)}
          title={runModalConfig.title}
          runs={runModalConfig.runs}
        />
      )}
      {isPlayerModalOpen && (
        <PlayerSelectionModal
          players={playerToSelect === 'bowler' 
            ? bowlingTeam.players.filter(p => { const perf = bowlingPerformances.find(bp => bp.playerId === p._id); return !perf || perf.overs < maxOversPerBowler; }) 
            : battingTeam.players.filter(p => { const perf = battingPerformances.find(bp => bp.playerId === p._id); return !perf || !perf.isOut; })
          }
          title={`Select ${playerToSelect}`}
          onClose={() => setIsPlayerModalOpen(false)}
          onSelect={handlePlayerSelect}
          disabledPlayerIds={[striker?.playerId, nonStriker?.playerId].filter(Boolean)}
        />
      )}
      {isSettingsModalOpen && (
        <SettingsModal
          maxOversPerBowler={maxOversPerBowler}
          setMaxOversPerBowler={setMaxOversPerBowler}
          totalMatchOvers={match.overs}
          onClose={() => setIsSettingsModalOpen(false)}
          handleUndo={handleUndo}
          undosLeft={undosLeft}
          historyLength={history.length}
          handleSuspend={handleSuspendMatch}
        />
      )}
      <div className="scoreboard-column">
        <div className="card live-score-display">
          <div className="live-score-header">
            <h3>{battingTeam.teamName} Batting</h3>
            {inningNumber === 2 && targetScore && <p>Target: {targetScore}</p>}
          </div>
          <div className="live-score-numbers">
            <h1>{score}<span>/{wickets}</span></h1>
            <p>Overs: {overs}.{balls}</p>
          </div>
          {isFreeHit && <div className="free-hit-indicator">FREE HIT</div>}
        </div>
        <div className="card player-stats-live">
          {/* --- ✅ START: Updated Striker Selection Logic --- */}
          <div className="player-stat-row">
            {striker ? (
              <p>
                <strong>{striker.name}*</strong>: {striker.runs} ({striker.balls})
                <span className="boundary-stats">[4s: {striker.fours || 0}, 6s: {striker.sixes || 0}]</span>
              </p>
            ) : (
              <span>Striker</span>
            )}
            <button onClick={() => { setPlayerToSelect('striker'); setIsPlayerModalOpen(true); }}>
                {striker ? 'Change' : 'Select'}
            </button>
          </div>
          {/* --- ✅ END: Updated Striker Selection Logic --- */}
          
          {/* --- ✅ START: Updated Non-Striker Selection Logic --- */}
          <div className="player-stat-row">
            {nonStriker ? (
              <p>
                <strong>{nonStriker.name}</strong>: {nonStriker.runs} ({nonStriker.balls})
                <span className="boundary-stats">[4s: {nonStriker.fours || 0}, 6s: {nonStriker.sixes || 0}]</span>
              </p>
            ) : (
              <span>Non-Striker</span>
            )}
            <button onClick={() => { setPlayerToSelect('nonStriker'); setIsPlayerModalOpen(true); }}>
                {nonStriker ? 'Change' : 'Select'}
            </button>
          </div>
          {/* --- ✅ END: Updated Non-Striker Selection Logic --- */}

          <div className="bowler-live">
            {/* --- ✅ START: Updated Bowler Selection Logic --- */}
            <div className="player-stat-row">
              {bowler ? <p><strong>{bowler.name}</strong></p> : <span>Bowler</span>}
              <button onClick={() => { setPlayerToSelect('bowler'); setIsPlayerModalOpen(true); }}>
                {bowler ? 'Change' : 'Select'}
              </button>
            </div>
            {/* --- ✅ END: Updated Bowler Selection Logic --- */}
            {bowler && <p>O-R-W: {bowler.overs}.{bowler.balls}-{bowler.runsConceded}-{bowler.wickets}</p>}
          </div>
        </div>
      </div>
      <div className="controls-column">
        <div className="card">
          <div className="card-header-controls">
            <h2>Scoring Controls</h2>
            <button onClick={() => setIsSettingsModalOpen(true)} className="settings-button">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
            </button>
          </div>
          <div className="scoring-controls">
            <div className="run-buttons">
              <button onClick={() => processBall(0)}>0</button>
              <button onClick={() => processBall(1)}>1</button>
              <button onClick={() => processBall(2)}>2</button>
              <button onClick={() => processBall(3)}>3</button>
              <button onClick={() => processBall(4)}>4</button>
              <button onClick={() => processBall(6)}>6</button>
            </div>
            <div className="extra-buttons">
              <button className="wicket-btn" onClick={handleWicket}>Wicket</button>
              <button onClick={() => handleExtraClick('wide')}>Wide</button>
              <button onClick={() => handleExtraClick('noBall')}>No Ball</button>
              <button onClick={() => handleExtraClick('bouncer')}>Bouncer</button>
              <button onClick={() => handleExtraClick('legBye')}>Leg Bye</button>
              <button onClick={() => handleExtraClick('bye')}>Bye</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LiveScoringPage;