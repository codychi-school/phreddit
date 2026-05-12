import { useState } from 'react';
import axios from 'axios';

export default function VoteButtons({}) {
  const handleVote = async (voteType) => {
    
  };

  return (
    <div className="vote-buttons">
      <button
        onClick={() => handleVote('up')}
        className={userVote === 'up' ? 'vote-active' : ''}
        disabled={loading}
      >
        ▲
      </button>
      <span>{reputation}</span>
      <button
        onClick={() => handleVote('down')}
        className={userVote === 'down' ? 'vote-active' : ''}
        disabled={loading}
      >
        ▼
      </button>
    </div>
  );
}