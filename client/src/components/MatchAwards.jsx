// client/src/components/MatchAwards.jsx

import React from 'react';
import '../App.css';

// --- SVG Icons for Awards ---
const TrophyIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>;
const BatIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 10.5L22 3M6 15l5-5M2 22l5.5-1.5L9 19l-1.5 1.5L2 22zM10 14l-1.5 1.5L7 17l1.5-1.5L10 14z"/></svg>;
const BallIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="2" x2="12" y2="22"></line><path d="M22 12c-6 0-10-4-10-10S6 12 2 12"></path></svg>;
const ZapIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>;
// --- NEW: Icon for Fielder ---
const FielderIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s-8-4.5-8-11.5a8 8 0 0 1 16 0C20 17.5 12 22 12 22z"/><circle cx="12" cy="10" r="3"/></svg>;


function AwardCard({ icon, title, awardWinner }) {
  if (!awardWinner || !awardWinner.name) return null;
  return (
    <div className="award-card">
      <div className="award-icon">{icon}</div>
      <div className="award-details">
        <span className="award-title">{title}</span>
        <span className="award-player">{awardWinner.name}</span>
      </div>
    </div>
  );
}

function MatchAwards({ awards }) {
  if (!awards) return null;

  return (
    <div className="awards-container">
      <h3>Match Awards</h3>
      <div className="awards-grid">
        <AwardCard icon={<TrophyIcon />} title="Man of the Match" awardWinner={awards.manOfTheMatch} />
        <AwardCard icon={<BatIcon />} title="Best Batsman" awardWinner={awards.bestBatsman} />
        <AwardCard icon={<BallIcon />} title="Best Bowler" awardWinner={awards.bestBowler} />
        <AwardCard icon={<ZapIcon />} title="Super Striker" awardWinner={awards.superStriker} />
        {/* --- NEW: Display Electric Fielder Award --- */}
        <AwardCard icon={<FielderIcon />} title="Electric Fielder" awardWinner={awards.electricFielder} />
      </div>
    </div>
  );
}

export default MatchAwards;