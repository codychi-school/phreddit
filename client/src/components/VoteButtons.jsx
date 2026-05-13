import { useState, useEffect } from 'react';
import axios from 'axios';

export default function VoteButtons({ model, id, upVotes=0, downVotes=0, user, setUser, users, setUsers }) {
  const [upvote, setUpvote] = useState(upVotes);
  const [downvote, setDownvote] = useState(downVotes);
  const [userVote, setUserVote] = useState(null);
  const [loading, setLoading] = useState(false);
  const endpointModel =
    model?.toLowerCase() === 'post'
      ? 'posts'
      : model?.toLowerCase() === 'comment'
      ? 'comments'
      : `${model?.toLowerCase()}s`;

  const handleVote = async (voteType) => {
    if(loading) return;
    const value = voteType === 'up' ? 1 : -1;
    setLoading(true);

    try {
      const res = await axios.put(`http://127.0.0.1:8000/${endpointModel}/vote`, {
        id,
        vote: value,
      });
      setUsers(await axios.get("http://127.0.0.1:8000/users"));
      setUpvote(res.data.upvotes);
      setDownvote(res.data.downvotes);
      setUserVote(voteType);
    } catch (err) {
      console.error('Vote failed', err);
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="vote-buttons">
      <span>{"Upvotes: "+upvote+" "}</span>
      {user!=="Guest"&&<button
        onClick={() => handleVote('up')}
        disabled={loading}
        className={userVote === 'up' ? 'vote-active' : ''}
      >
        ▲
      </button>}
      {user!=="Guest"&&<button
        onClick={() => handleVote('down')}
        disabled={loading}
        className={userVote === 'down' ? 'vote-active' : ''}
      >
        ▼
      </button>}
      <span>{"Downvotes: "+downvote+" "}</span>
    </div>
  );
}
