import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const PhredditContext = createContext();

export const usePhreddit = () => {
  const context = useContext(PhredditContext);
  if (!context) {
    throw new Error('usePhreddit must be used within a PhredditProvider');
  }
  return context;
};

const sortByNewest = (posts) => {
  return [...posts].sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate));
};

const validEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

axios.defaults.withCredentials = true;

export const PhredditProvider = ({ children }) => {
  const [posts, setPosts] = useState([]);
  const [communities, setCommunity] = useState([]);
  const [linkFlairs, setLinkFlairs] = useState([]);
  const [comments, setComments] = useState([]);
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [view, setView] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/communities")
      .then((res) => {
        setCommunity(res.data);
      })
      .catch((err) => {
        console.log(err);
      });
  }, []);

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/posts")
      .then((res) => {
        setPosts(sortByNewest(res.data));
      })
      .catch((err) => {
        console.log(err);
      });
  }, []);

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/linkFlairs")
      .then((res) => {
        setLinkFlairs(res.data);
      })
      .catch((err) => {
        console.log(err);
      });
  }, []);

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/comments")
      .then((res) => {
        setComments(res.data);
      })
      .catch((err) => {
        console.log(err);
      });
  }, []);

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/me")
      .then(res => {
        setUser(res.data);
      })
      .catch(() => {
        setUser(null);
      });
  }, []);

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/users")
      .then(res => {
        setUsers(res.data);
      })
      .catch(() => {
        setUsers(null);
      });
  }, []);
  const value = {
    posts,
    setPosts,
    communities,
    setCommunity,
    linkFlairs,
    setLinkFlairs,
    comments,
    setComments,
    user,
    setUser,
    users,
    setUsers,
    view,
    setView,
    search,
    setSearch,
    sortByNewest,
    validEmail
  };

  return (
    <PhredditContext.Provider value={value}>
      {children}
    </PhredditContext.Provider>
  );
};