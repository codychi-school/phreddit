import { useState } from 'react';
import axios from 'axios';

export default function VoteButtons({ model, id, reputation = 0, onVote }) {
  const [currentReputation, setCurrentReputation] = useState(reputation);
  const [userVote, setUserVote] = useState(null);

  const endpointModel =
    model?.toLowerCase() === 'post'
      ? 'posts'
      : model?.toLowerCase() === 'comment'
      ? 'comments'
      : `${model?.toLowerCase()}s`;

  const handleVote = async (voteType) => {
    const value = voteType === 'up' ? 1 : -1;
    if (userVote === voteType) return;

    try {
      const res = await axios.put(`http://127.0.0.1:8000/${endpointModel}/vote`, {
        id,
        vote: value,
      });

      const updatedReputation = res.data.reputation;
      setCurrentReputation(updatedReputation);
      setUserVote(voteType);
      if (onVote) onVote(updatedReputation);
    } catch (err) {
      console.error('Vote failed', err);
    }
  };

  return (
    <div className="vote-buttons">
      <button
        onClick={() => handleVote('up')}
        className={userVote === 'up' ? 'vote-active' : ''}
      >
        ▲
      </button>
      <span>{currentReputation}</span>
      <button
        onClick={() => handleVote('down')}
        className={userVote === 'down' ? 'vote-active' : ''}
      >
        ▼
      </button>
    </div>
  );
}
