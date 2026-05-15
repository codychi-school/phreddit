import {useState, useEffect, useRef} from 'react';
import axios from 'axios';
import Timestamp from './timestamp';
import VoteButtons from './VoteButtons';
import { usePhreddit } from './PhredditContext';

const sortByNewest = (posts) => {
  return [...posts].sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate));
};

const getPostCommunity = (post, communities) =>
  communities.find(c => c.postIDs.includes(post._id));

const isJoinedPost = (post, communities, user) => {
  if (!user || user === "Guest" || !Array.isArray(user.communities)) return false;
  const community = getPostCommunity(post, communities);
  return community ? user.communities.includes(community._id) : false;
};

const sortPosts = (posts, communities, user, comments, mode = "newest") => {
  return [...posts].sort((a, b) => {
    const aJoined = isJoinedPost(a, communities, user);
    const bJoined = isJoinedPost(b, communities, user);

    if (aJoined !== bJoined) {
      return aJoined ? -1 : 1;
    }

    if (mode === "oldest") {
      return new Date(a.postedDate) - new Date(b.postedDate);
    }

    if (mode === "active") {
      const dateA = getPostActivityDate(a, comments);
      const dateB = getPostActivityDate(b, comments);
      return dateB - dateA;
    }

    return new Date(b.postedDate) - new Date(a.postedDate);
  });
};

const validEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};
axios.defaults.withCredentials = true;

export default function Phreddit() {
    const {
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
        setSearch
    } = usePhreddit();
    
    const selectedPost = posts.find(p => p._id === view);
    const selectedCommunity = communities.find(c=>c._id===view);
    const selectedComment = comments.find(c=>c._id===view);
    console.log(user);
  return (
    <>
      {(!user)&&(view==="Welcome"||view==="")&&<Welcome />}
      {(!user||user==="Guest")&&view==="Register"&&<Register />}
      {(!user||user==="Guest")&&view==="Login"&&<Login />}
      {user&&view!=="Register"&&view!=="Login"&&
      <div>
      <Header />
      <hr/>
      <div id="main">
        <NavBar />
        <div id="divider"/>
        {(view===""||view.startsWith("p")||selectedCommunity)&&(<Content />)}
        {view==="NewPost"&&(<NewPost />)}
        {view==="NewCommunity"&&(<NewCommunity />)}
        {(selectedPost||selectedComment)&&<NewComment />}
        {view==="UserProfile"&&(<UserProfile />)}
      </div>
      </div>}
    </>
  );
}

function Welcome() {
    const { view, setView, user, setUser } = usePhreddit();
    return (
        <>
        <title>Welcome to Phreddit</title>
        <div className="welcome-container">
            <div className="welcome-card">
                <div className="brand-header">
                    <h1>Phreddit</h1>
                    <p>(Phake Reddit) - The Lungs of the Internet</p>
                </div>
                <div className="welcome-content">
                    <div className="welcome-greeting">Welcome back</div>
                    <div className="welcome-sub">Join the community or browse as a guest</div>

                    <div className="action-buttons">
                        <button id="registerBtn" onClick={()=>setView("Register")}>
                            Register as new user
                        </button>
                        <button id="loginBtn" onClick={()=>setView("Login")}>
                            Log in
                        </button>
                        <button id="guestBtn" className="guest-btn" onClick={()=>{
                            setUser("Guest");
                            setView("");
                        }}>
                            Continue as guest
                        </button>
                    </div>

                    <hr />
                    <div className="footer-note">
                        By continuing you agree to our imaginary Terms and Privacy Policy.
                    </div>
                </div>
            </div>
        </div>
        </>
    )
}

function Register() {
    const { view, setView, users, setUsers } = usePhreddit();
    const [first, setFirst] = useState("");
    const [last, setLast] = useState("");
    const [display, setDisplay] = useState("");
    const [password, setPassword] = useState("");
    const [verify, setVerify] = useState("");
    const [email, setEmail] = useState("");
    const handleRegister= async () => {
      if(!first) {
        alert("First name is required");
        return;
      }
      if(!last) {
        alert("Last name is required");
        return;
      }
      if(!display) {
        alert("Display name is required");
        return;
      }
      if(!password) {
        alert("Password is required");
        return;
      }
      if(!email) {
        alert("Email is required");
        return;
      }
      if(!validEmail(email)) {
        alert("Email is not valid");
        return;
      }
      if(verify!==password) {
        alert("Passwords do not match");
        return;
      }
      if(password.includes(first)||password.includes(last)||
      password.includes(display)||password.includes(email.substring(0, email.indexOf('@')))) {
        alert("Password contains sensitive information");
        return;
      }
      const newUser = {
        firstName: first,
        lastName: last,
        displayName: display,
        password,
        email,
        communities:[],
        voted:[],
        communitiesCreated:[],
        posts:[],
        comments:[]
      }
      try{
        const res = await axios.post("http://127.0.0.1:8000/users", newUser)
        setUsers(res.data);
      } catch(e) {
        console.log(e);
      }
      setView("Welcome");
    }
    return (
    <>
    <div id="registerForm">
      <h2>Register an Account</h2>
      <label>First Name*</label>
      <input id="firstName"
      value={first}
      onChange={(e)=>setFirst(e.target.value)}/>
      <label>Last Name*</label>
      <input id="lastName"
      value={last}
      onChange={(e) => setLast(e.target.value)}
      />
      <label>Email*</label>
      <input id="email"
      value={email}
      onChange={(e)=>setEmail(e.target.value)}/>
      <label>Display Name*</label>
      <input id="displayName"
      value={display}
      onChange={(e)=>setDisplay(e.target.value)}/>
      <label>Password*</label>
      <input id="password"
      value={password}
      onChange={(e)=>setPassword(e.target.value)}/>
      <label>Verify Password*</label>
      <input id="verify"
      value={verify}
      onChange={(e)=>setVerify(e.target.value)}/>

      <button id="registerBtn" onClick={handleRegister}>Register</button>
    </div>
    </>
    )
}

function Login() {
    const { view, setView, user, setUser } = usePhreddit();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const handleLogin = async()=>{
        if(!email) {
            alert("Email is required");
            return;
        }
        if(!password) {
            alert("Password is required");
            return;
        }
        try {
            const res = await axios.post("http://127.0.0.1:8000/login", {email,password});
            setUser(res.data);
            setView("");
        } catch(e) {
            const status = e.response.status;
            const errorMessage = e.response.data.error;
            alert(`Login failed: ${errorMessage} (Status ${status})`);
        }
    }
    return (
    <>
    <div id="loginForm">
      <h2>Login</h2>
      <label>Email*</label>
      <input id="email"
      value={email}
      onChange={(e)=>setEmail(e.target.value)}/>
      <label>Password*</label>
      <input id="password"
      value={password}
      onChange={(e)=>setPassword(e.target.value)}/>

      <button id="loginBtn" onClick={handleLogin}>Login</button>
    </div>
    </>
    )
}

function Header() {
  const { view, setView, posts, setPosts, search, setSearch, communities, setCommunity, user, setUser } = usePhreddit();
  return (
    <>
      <div id="header" className="phreddit">
        <h1 id="logo" onClick={()=>{
          setView("");
          setSearch("");
          if(user==="Guest") setUser();
          axios.get("http://127.0.0.1:8000/posts")
          .then((res)=>{
            setPosts(sortByNewest(res.data));
          })
          .catch((err)=>{
            console.log(err)
          });
          axios.get("http://127.0.0.1:8000/communities")
          .then((res)=>{
            setCommunity(res.data);
          })
          .catch((err)=>{
            console.log(err)
          });
        }}>Phreddit (Phake Reddit)</h1>
        <input type="text" placeholder="Search phreddit..." id="search" 
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            axios.get(`http://127.0.0.1:8000/posts?search=${e.target.value}`)
            .then((res)=>{
              setPosts(sortByNewest(res.data));
              setSearch(e.target.value);
            })
            .catch((err)=>{
              console.log(err)
            })
          }
        }}/>
        <button id="postButton" disabled={user==="Guest"}onClick={()=>{
            setView("NewPost")
        }}
          className={view==="NewPost"?"active-link":""}>Create Post</button>
        <button id="userButton" onClick={()=>{
            if(user!=="Guest") {
              setView("UserProfile");
            }
        }}>{user==="Guest"?"Guest":user.displayName}</button>
        {user!=="Guest"&&<button id="logout" onClick={async ()=>{
            await axios.post("http://127.0.0.1:8000/logout");
            setUser();
            setView("Welcome");
        }}>Log Out</button>}
      </div>
    </>
  );
}

function NavBar() {
  const { view, setView, communities, setCommunity, posts, setPosts, search, setSearch, user } = usePhreddit();
  const isActive = view === ""&&!search;
  return (
    <>
    <div id="navbar">
      <a id="home" onClick={()=>{
        setView("");
        setSearch("");
        axios.get("http://127.0.0.1:8000/posts")
        .then((res)=>{
          setPosts(sortByNewest(res.data));
        })
        .catch((err)=>{
          console.log(err)
        });
        axios.get("http://127.0.0.1:8000/communities")
        .then((res)=>{
          setCommunity(res.data);
        })
        .catch((err)=>{
          console.log(err)
        });
      }}
      className={isActive ? "active-link" : ""}>Home</a>
      <hr/>
      <h2>Communities</h2>
      <button id="createCommunity" disabled={user==="Guest"} onClick={()=>{
        setView("NewCommunity")
    }}
        className={view==="NewCommunity"?"active-link":""}>Create Community</button>
      <Communities />
    </div>
    </>
  )
}

function UserProfile() {
  const { user, setUser, users, setUsers, communities, setCommunity, posts, setPosts, comments, setComments } = usePhreddit();
  const [listing, setListing] = useState("Community");
  const [editingItem, setEditingItem] = useState(null);
  const [editingType, setEditingType] = useState(null);
  const [viewedUser, setViewedUser] = useState(user);
  
  const handleViewUser = async (u) => {
    try {
      const res = await axios.get(`http://127.0.0.1:8000/user/${u._id}`);
      setViewedUser(res.data);
    } catch (err) {
      console.log(err);
      setViewedUser(u);
    }
  };
  
  const userCommunities = communities.filter(c => viewedUser.communitiesCreated?.includes(c._id));
  const userPosts = posts.filter(p => viewedUser.posts?.includes(p._id));
  const userComments = comments.filter(c => viewedUser.comments?.includes(c._id));
  let nonAdminUsers;
  if(user.admin&&users) nonAdminUsers=users.filter(u => !u.admin);
  return (
    <>
    <div id="userPage">
      <div id="userHeader">
        {viewedUser !== user && <button onClick={() => setViewedUser(user)}>Back to My Profile</button>}
        <div>
          <h2>Display Name</h2>
          <p>{viewedUser.displayName}</p>
        </div>
        <div>
          <h2>Email</h2>
          <p>{viewedUser.email}</p>
        </div>
        <div>
          <h2>Member Since</h2>
          <p><Timestamp d={viewedUser.joined}/></p>
        </div>
        <div>
          <h2>Reputation</h2>
          <p>{viewedUser.reputation}</p>
        </div>
      </div>
      <hr/>
      <div id="userBody">
        <div id="listingButtons">
          <button className={listing==="Community"?"active-link":""} onClick={()=>{
              setListing("Community");
            }}>Community</button>
          <button className={listing==="Post"?"active-link":""} onClick={()=>{
            setListing("Post");
          }}>Post</button>
          <button className={listing==="Comment"?"active-link":""} onClick={()=>{
            setListing("Comment");
          }}>Comment</button>
          {viewedUser.admin&&<button className={listing==="Users"?"active-link":""} onClick={()=>{
            setListing("Users");
          }}>Users</button>}
        </div>
        {!editingItem && listing==="Community"&&<div id="userCommunities">
          {userCommunities.map((community)=> (
            <div key={community._id}>
              <a  onClick={()=>{
                setEditingItem(community);
                setEditingType("Community");
              }}>{community.name}</a>
              <button onClick={async ()=>{
                if(confirm("Are you sure you want to delete this community ")){
                  const res = await axios.delete("http://127.0.0.1:8000/community", {data:community});
                  setUser(res.data.user);
                  setCommunity(res.data.communities);
                }
              }}>Delete</button>
            </div>
          ))}
        </div>}
        {editingItem && editingType==="Community" && <NewCommunity communityToEdit={editingItem} onClose={()=>{ setEditingItem(null); setEditingType(null); }} />}
        {!editingItem && listing==="Post"&&<div id="userPosts">
          {userPosts.map((post)=> (
            <div key={post._id}>
              <h2  onClick={()=>{
                setEditingItem(post);
                setEditingType("Post");
              }}>{post.title}</h2>
              <button onClick={async ()=>{
                if(confirm("Are you sure you want to delete this post")){
                  const res = await axios.delete("http://127.0.0.1:8000/post", {data:post});
                  setUser(res.data.user);
                  setPosts(res.data.posts);
                }
              }}>Delete</button>
            </div>
          ))}
        </div>}
        {editingItem && editingType==="Post" && <NewPost postToEdit={editingItem} onClose={()=>{ setEditingItem(null); setEditingType(null); }} />}
        {!editingItem && listing==="Comment"&&<div id="userComments">
          {userComments.map((comment)=> (
            <div key={comment._id}>
              <div  onClick={()=>{
                setEditingItem(comment);
                setEditingType("Comment");
              }}>{comment.content}</div>
              <button onClick={async ()=>{
                if(confirm("Are you sure you want to delete this comment")) {
                  const res = await axios.delete("http://127.0.0.1:8000/comment", {data:comment});
                  setUser(res.data.user);setComments(res.data.comments);
                }
              }}>Delete</button>
            </div>
          ))}
        </div>}
        {editingItem && editingType==="Comment" && <NewComment commentToEdit={editingItem} onClose={()=>{ setEditingItem(null); setEditingType(null); }} />}
        {viewedUser.admin&&listing==="Users"&&<div id="users">
          {nonAdminUsers.map((u)=> (
            <div key={u._id} className="profile-row">
              <a onClick={() => handleViewUser(u)}>{u.displayName}</a>
              <span>{u.email}</span>
              <span>Reputation: {u.reputation}</span>
              <button onClick={async () => {
                if(confirm("Are you sure you want to delete the user?")) {
                  const res = await axios.delete("http://127.0.0.1:8000/user", { data: u });
                  setUsers(res.data.users);
                  setCommunity(res.data.communities);
                  setPosts(res.data.posts);
                  setComments(res.data.comments);
                  setViewedUser(user);
                }
              }}>Delete</button>
            </div>
          ))}
        </div>}
      </div>
    </div>
    </>
  )
}

function Communities() {
    const { communities, setCommunity, posts, setPosts, view, setView, user } = usePhreddit();
    const selectedCommunity = communities.find(c=>c._id===view);
    const sortedCommunities = [...communities].sort((a, b) => {
    const userIsLoggedIn = user!=="Guest" && Array.isArray(user.communities);
        if (!userIsLoggedIn) return 0;
        const aJoined = user.communities.includes(a._id);
        const bJoined = user.communities.includes(b._id);

        if (aJoined && !bJoined) return -1;
        if (!aJoined && bJoined) return 1;
        return 0;
    });
  return (
    <>
    <div id="communities">
      {sortedCommunities.map((community)=> (
        <a key={community._id} onClick={()=>{
          axios.get(`http://127.0.0.1:8000${community.url}`)
          .then((res)=>{
            setPosts(sortByNewest(res.data));
            setView(community._id);
          })
          .catch((err)=>{
            console.log(err)
          })
        }}
        className={(selectedCommunity&&
          selectedCommunity.name===community.name)?"active-link":""}>{community.name}</a>
      ))}
    </div>
    </>
  )
}

function Content() {
  const { view, setView, posts, setPosts, communities, setCommunity, linkFlairs, setLinkFlairs, comments, setComments, search, setSearch, user, setUser } = usePhreddit();
  const [allPosts, setAllPosts] = useState([]);
  useEffect(()=>{
    axios.get("http://127.0.0.1:8000/posts")
    .then((res)=>{
      setAllPosts(res.data);
    })
    .catch((err)=>{
      console.log(err)
    })
  }, []);
  const selectedPost = posts.find(p => p._id === view.substring(1));
  const selectedCommunity = communities.find(c=>c._id===view);
  const [sortMode, setSortMode] = useState("newest");
  const handleJoinCommunity = async () => {
    try{
      const res = await axios.put("http://127.0.0.1:8000/communities/user", selectedCommunity);
      setUser(res.data.user);
      setCommunity(res.data.communities);
    } catch(err) {
      console.log(err);
    }
  }
  return (
    <>
    <div id="content">
      <div id="postHeader">
        {!search&&
        view===""&&posts.length==allPosts.length&&<h2 id="pageHeader">All Posts</h2>}
        {selectedCommunity&&
        <div>
          <h2 id="pageHeader">{selectedCommunity.name}</h2>
          <p>{renderWithLinks(selectedCommunity.description)}</p>
          {user!=="Guest"&&<button onClick={handleJoinCommunity}>
            {user.communities.includes(selectedCommunity._id)?"Leave ":"Join "}Community
            </button>}
        </div>}
        {view===""&&search&& (
          <div>
            <h2 id="pageHeader">
              {posts.length === 0
                ? `No results found for: ${search}`
                : `Results for: ${search}`}
            </h2>
          </div>
        )}
        {(view===""||selectedCommunity)&&<div id="sortPostButtons">
          <button id="newestPosts" className={sortMode==="newest"?"active-link":""} onClick={()=>{
            setSortMode("newest");
          }}>Newest</button>
          <button id="oldestPosts" className={sortMode==="oldest"?"active-link":""} onClick={()=>{
            setSortMode("oldest");
          }}>Oldest</button>
          <button id="activePosts" className={sortMode==="active"?"active-link":""} onClick={()=>{
            setSortMode("active");
          }}>Active</button>
        </div>}
      </div>
      
      {(view===""||selectedCommunity)&&<Posts sortMode={sortMode} postsToShow={selectedCommunity ? posts.filter(p => selectedCommunity.postIDs.includes(p._id)) : posts} />}
      {selectedPost &&(() => {
        const community = communities.find(c => c.postIDs.includes(selectedPost._id));
        return (
          <Post
            post={selectedPost}
            posts={posts}
            setPosts={setPosts}
            linkFlairs={linkFlairs} 
            setLinkFlairs={setLinkFlairs}
            community={community}
            view={view}
            setView={setView}
            comments={comments}
            setComments={setComments}
          />
        );
      })()}
    </div>
    </>
  )
}

function getLatestCommentDate(commentID, comments) {
  const comment = comments.find(c => c._id.toString() === commentID.toString());
  let latest = new Date(comment.commentedDate);

  comment.commentIDs.forEach(replyID => {
    const replyDate = getLatestCommentDate(replyID, comments);
    if (replyDate > latest) latest = replyDate;
  });

  return latest;
};
function getPostActivityDate(post, comments) {
  let latest = new Date(post.postedDate);
  post.commentIDs.forEach(commentID => {
    const commentDate = getLatestCommentDate(commentID, comments);
    if (commentDate > latest) latest = commentDate;
  });

  return latest;
};

function Posts({ sortMode, postsToShow }) {
    const { posts, setPosts, communities, setCommunity, linkFlairs, setLinkFlairs, comments, setComments, 
      search, setSearch, view, setView, user, setUser, users, setUsers } = usePhreddit();
  const selectedCommunity = communities.find(c=>c._id===view);
  const effectivePosts = postsToShow || posts;
  const sortedPosts = sortPosts(effectivePosts, communities, user, comments, sortMode);
  
  const firstNonJoinedIndex = sortedPosts.findIndex(
    post => !isJoinedPost(post, communities, user)
  );
  
  return (
    <div id="posts">
      <hr />
      <div id="postCount">{effectivePosts.length} posts</div>
      {selectedCommunity && (
        <div id="memberCount">{selectedCommunity.memberCount} members</div>
      )}
      {sortedPosts
      .map((post, index) => {
        const community = communities.find(c => c.postIDs.includes(post._id));
        return (
          <div key={post._id}>
            {index === firstNonJoinedIndex && firstNonJoinedIndex !== -1 && (
              <>
                <hr />
                <div style={{textAlign: 'center', color: '#888', fontSize: '0.9em', margin: '10px 0'}}>
                  Other Posts
                </div>
                <hr />
              </>
            )}
            <VoteButtons
              model="Post"
              id={post._id}
              upVotes={post.upvotes}
              downVotes={post.downvotes}
              user={user}
              setUser={setUser}
              users={users}
              setUsers={setUsers}
            />
            <div className='post' onClick={() => {setView("p"+post._id);}}>
            <div className="post-meta">
              {community?.name || "Unknown"} | {post.postedBy} | <Timestamp d={post.postedDate}/>
            </div>
            <div className="post-title">
              {post.title}
            </div>
            {post.linkFlairID && linkFlairs.find(f => f._id === post.linkFlairID) && (
              <div className="post-flair">
                {linkFlairs.find(f => f._id === post.linkFlairID).content}
              </div>
            )}
            <div className="post-preview">
              {renderWithLinks(post.content.substring(0, 80) + (post.content.length > 80 ? "..." : ""))}
            </div>
            <div className="post-stats">
              Views: {post.views} | Comments: {comments.length>0&&post.commentCount}
            </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Post({ post, community, view, setView }) {
  const { posts, setPosts, linkFlairs, setLinkFlairs, comments, setComments, user, setUser, users, setUsers } = usePhreddit();
  const hasRun = useRef(false);
  useEffect(() => {
    const updatePosts = async () =>{
      if(hasRun.current) return;
      hasRun.current = true;
      try {
        const res = await axios.put("http://127.0.0.1:8000/posts/views", {postID: post._id});
        setPosts(res.data);
      } catch (err) {
        console.log(err);
      }
    }
    updatePosts();
  }, []);
  const flairObj = post.linkFlairID
    ? linkFlairs.find(f => f._id === post.linkFlairID)
    : null;
  return (
    <div id="postView">
      
      <div className="post-meta">
        {community.name} | <Timestamp d={post.postedDate}/>
      </div>

      <div className="post-user">
        {post.postedBy}
      </div>

      <VoteButtons
        model="Post"
        id={post._id}
        upVotes={post.upvotes}
        downVotes={post.downvotes}
        user={user}
        setUser={setUser}
        users={users}
        setUsers={setUsers}
      />

      <h2 className="post-title">
        {post.title}
      </h2>

      {flairObj && (
        <div className="post-flair">
          {flairObj.content}
        </div>
      )}

      <div className="post-content">
        {renderWithLinks(post.content)}
      </div>

      <div className="post-stats">
        Views: {post.views} | Comments: {post.commentCount}
      </div>

      {user!=="Guest"&&<button
        className="commentButton"
        onClick={() => {setView(post._id);}}
      >
        Add a comment
      </button>}
      <CommentList
        commentIDs={post.directCommentIDs}
        level={0}
        comments={comments}
        setComments={setComments}
        view={view}
        setView={setView}
      />

      <hr />

    </div>
  );
}
function CommentList({ commentIDs, level }) {
  const { comments, setComments, view, setView } = usePhreddit();
  const comments1 = commentIDs
    .map(id => comments.find(c => c._id === id))
    .filter(c => c !== undefined)
    .sort((a, b) => new Date(b.commentedDate) - new Date(a.commentedDate));

  return (
    <div style={{ textAlign: 'left' }}>
      {comments1.map(comment => (
        <Comment
          key={comment._id}
          comment={comment}
          level={level}
          comments={comments}
          setComments={setComments}
          view = {view}
          setView={setView}
        />
      ))}
    </div>
  );
}
function Comment({ comment, level }) {
  const { comments, setComments, view, setView, user, setUser, users, setUsers } = usePhreddit();
  return (
    <div style={{ marginLeft: `${level * 20}px`, marginTop: "10px" }}>
      <VoteButtons
        model="Comment"
        id={comment._id}
        upVotes={comment.upvotes}
        downVotes={comment.downvotes}
        user={user}
        setUser={setUser}
        users={users}
        setUsers={setUsers}
      />
      <div>
        {comment.commentedBy} | <Timestamp d={comment.commentedDate}/>
      </div>
      <div>{renderWithLinks(comment.content)}</div>
      {user!=="Guest"&&<button className="replyButton" onClick={()=>{setView(comment._id);}}>Reply</button>}
      <CommentList
        commentIDs={comment.commentIDs}
        level={level + 1}
        comments={comments}
        setComments={setComments}
        view={view}
        setView={setView}
      />
    </div>
  );
}

function NewPost({ postToEdit, onClose }) {
  const { posts, setPosts, communities, setCommunity, linkFlairs, setLinkFlairs, view, setView, user, setUser } = usePhreddit();
  const isEditing = !!postToEdit;
  const sortedCommunities = [...communities].sort((a, b) => {
    const userIsLoggedIn = user !== "Guest" && Array.isArray(user.communities);
    if (!userIsLoggedIn) return 0;
    const aJoined = user.communities.includes(a._id);
    const bJoined = user.communities.includes(b._id);
    if (aJoined && !bJoined) return -1;
    if (!aJoined && bJoined) return 1;
    return 0;
  });
  
  const communityObj = postToEdit ? communities.find(c => c.postIDs.includes(postToEdit._id)) : null;
  
  const [community, setCommunityState] = useState(isEditing ? communityObj?.name : sortedCommunities[0]?.name || "");
  const [title, setTitle] = useState(isEditing ? postToEdit.title : "");
  const [flair, setFlair] = useState(isEditing && postToEdit.linkFlairID ? linkFlairs.find(f => f._id === postToEdit.linkFlairID)?.content || "" : "");
  const [newFlair, setNewFlair] = useState("");
  const [content, setContent] = useState(isEditing ? postToEdit.content : "");
  
  const handlePost = async () => {
    if (!title) {
      alert("Title is required.");
      return;
    }
    if (title.length > 100) {
      alert("Title must be less than 100 characters.");
      return;
    }
    if (!content) {
      alert("Post content required.");
      return;
    }
    if (newFlair.length>30) {
      alert("Flair must be less than 30 characters.");
      return;
    }
    if(newFlair&&flair!="") {
      alert("Only one flair may be applied per post.");
      return;
    }
    let finalFlairID = linkFlairs.find(f=>f.content===flair);
    if (newFlair) {
      const flairObj = {
        content: newFlair
      };
      let flairID;
      try{
        const res = await axios.post("http://127.0.0.1:8000/linkFlairs", flairObj);
        setLinkFlairs(res.data.linkFlairs);
        flairID = res.data.id;
      } catch(err) {
        console.log(err);
      }
      finalFlairID = flairID;
    } else finalFlairID = finalFlairID?._id;
    const hyperlinks = checkHyperLink(content);
    if(hyperlinks==="") return;
    const com = communities.find(c => c.name === community);
    
    if (isEditing) {
      try {
        const updatedPost = { ...postToEdit, title, content: hyperlinks, linkFlairID: finalFlairID };
        await axios.put(`http://127.0.0.1:8000/posts/${postToEdit._id}`, updatedPost);
        const res = await axios.get("http://127.0.0.1:8000/posts");
        setPosts(res.data);
        onClose();
      } catch(err) {
        alert(err.response?.data?.error || err.message);
      }
    } else {
      const newPost = {
        community:com,
        title,
        content: hyperlinks,
        linkFlairID: finalFlairID,
        postedDate: new Date(),
        directCommentIDs: [],
        commentIDs: [],
        views: 0
      };
      let savedPostID;
      try {
        const res = await axios.post("http://127.0.0.1:8000/posts", newPost);
        setPosts(sortByNewest(res.data.posts));
        savedPostID = res.data.savedPostID;
        const res1 = await axios.put("http://127.0.0.1:8000/communities", {communityID:com._id, id:savedPostID});
        setCommunity(res1.data);
        const u = await axios.get("http://127.0.0.1:8000/me");
        setUser(u.data);
      } catch(err) {
        console.log(err);
      }
      setView("");
    }
  };
  
  return (
    <>
    <div id="postForm">
      <h2>{isEditing ? "Edit" : "Create"} Post</h2>
      {!isEditing && <><label>Community*</label>
      <select id="postCommunity"
      value={community}
      onChange={(e) => setCommunityState(e.target.value)}>
        {sortedCommunities.map(c => 
          <option key={c._id}>{c.name}</option>
        )}
      </select></>}
      <label>Title*</label>
      <input id="postTitle"
      value={title}
      onChange={(e) => setTitle(e.target.value)}/>
      <label>Existing Link Flair</label>
      <select id="flairSelect"
      value={flair}
      onChange={(e) => setFlair(e.target.value)}>
        <option value="">None</option>
        {linkFlairs.map(f =>
          <option key={f._id}>{f.content}</option>
        )}
      </select>
      <label>New Link Flair</label>
      <input id="newFlair"
      value={newFlair}
      onChange={(e) => setNewFlair(e.target.value)}/>
      <label>Content*</label>
      <textarea id="postContent"
      value={content}
      onChange={(e) => setContent(e.target.value)}></textarea>
      <div style={{display: 'flex', gap: '10px'}}>
        <button id="submitPostBtn" onClick={handlePost}>{isEditing ? "Save" : "Submit"} Post</button>
        {isEditing && <button onClick={onClose}>Cancel</button>}
      </div>
    </div>
    </>
  )
}

function NewCommunity({ communityToEdit, onClose }) {
  const { communities, setCommunity, view, setView, user, setUser } = usePhreddit();
  const isEditing = !!communityToEdit;
  
  const [name, setName] = useState(isEditing ? communityToEdit.name : "");
  const [desc, setDesc] = useState(isEditing ? communityToEdit.description : "");
  
  const handleCommunity = async () => {
    if (!name) {
      alert("Community name is required.");
      return;
    }
    if (name.length > 100) {
      alert("Community name must be less than 100 characters.");
      return;
    }
    if (!desc) {
      alert("Description is required.");
      return;
    }
    if (desc.length > 500) {
      alert("Description must be less than 500 characters.");
      return;
    }
    const hyperlinks = checkHyperLink(desc);
    if(hyperlinks==="") return;
    
    if (isEditing) {
      try {
        const updatedCommunity = { ...communityToEdit, name, description: hyperlinks };
        await axios.put(`http://127.0.0.1:8000/communities/${communityToEdit._id}`, updatedCommunity);
        const res = await axios.get("http://127.0.0.1:8000/communities");
        setCommunity(res.data);
        onClose();
      } catch(err) {
        alert(err.response?.data?.error || err.message);
      }
    } else {
      const newCommunity = {
        name,
        description: hyperlinks,
        postIDs: [],
        startDate: new Date()
      };
      try {
        const res = await axios.post("http://127.0.0.1:8000/communities", newCommunity)
        setCommunity(res.data);
        const com = res.data.find(c=>c.name===name);
        setView(com._id);
        const u = await axios.get("http://127.0.0.1:8000/me");
        setUser(u.data);
      } catch(err) {
        alert(err);
      }
    }
  };
  
  return (
    <>
    <div id="communityForm">
      <h2>{isEditing ? "Edit" : "Create"} Community</h2>
      <label>Community Name*</label>
      <input id="communityName" type="text" 
      value={name}
      onChange={(e)=>setName(e.target.value)}/>
      <label>Description*</label>
      <textarea id="communityDesc"
      value={desc}
      onChange={(e)=>setDesc(e.target.value)}></textarea>
      <div style={{display: 'flex', gap: '10px'}}>
        <button id="engenderBtn" onClick={handleCommunity}>{isEditing ? "Save" : "Engender"} Community</button>
        {isEditing && <button onClick={onClose}>Cancel</button>}
      </div>
    </div>
    </>
  )
}

function NewComment({ commentToEdit, onClose }) {
  const { posts, setPosts, comments, setComments, view, setView, user, setUser } = usePhreddit();
  const isEditing = !!commentToEdit;

  const [content, setContent] = useState(isEditing ? commentToEdit.content : "");
  const selectedPost = posts.find(p => p._id === view);
  const selectedComment = comments.find(c=>c._id===view);
  let postA;
  if(selectedComment) postA = "p"+findParentPost(selectedComment, comments, posts);
  
  const handleComment = async () => {
    if(!content) {
      alert("Content is required");
      return;
    }
    if(content.length>500) {
      alert("Content must be under 500 characters");
      return;
    }
    const hyperlinks = checkHyperLink(content);
    if(hyperlinks==="") return;
    
    if (isEditing) {
      try {
        const updatedComment = { ...commentToEdit, content: hyperlinks };
        await axios.put(`http://127.0.0.1:8000/comments/${commentToEdit._id}`, updatedComment);
        const res = await axios.get("http://127.0.0.1:8000/comments");
        setComments(res.data);
        onClose();
      } catch(err) {
        alert(err.response?.data?.error || err.message);
      }
    } else {
      const newComment = {
        parent: view,
        parentModel: selectedPost ? "Post" : "Comment",
        content: hyperlinks,
        commentIDs: [],
        commentedDate: new Date()
      };
      let savedCommentID;
      try {
        const res = await axios.post("http://127.0.0.1:8000/comments", newComment)
        const comments = res.data.comments;
        savedCommentID = res.data.savedCommentID;
        setComments(comments);
        const u = await axios.post("http://127.0.0.1:8000/me");
        setUser(u.data);
      } catch (err) {
        console.log(err);
      }
      
      if(selectedPost) {
        try {
          const res = await axios.put("http://127.0.0.1:8000/posts", {postID: selectedPost._id, id:savedCommentID, parent: true})
          setPosts(res.data);
        } catch (err) {
          console.log(err);
        }
      } else if(selectedComment) {
        try {
          const parentPost = findParentPost(selectedComment, comments, posts);
          const res = await axios.put("http://127.0.0.1:8000/comments", {commentID:selectedComment._id, id:savedCommentID})
          setComments(res.data);
          const res2 = await axios.put("http://127.0.0.1:8000/posts", {postID: parentPost, id:savedCommentID, parent: false})
          setPosts(res2.data);
        } catch (err) {
          console.log(err);
        }
      }
      selectedPost?setView("p"+selectedPost._id):setView(postA);
    }
  };
  
  return (
    <>
    <div id='commentForm'>
        <h2>{isEditing ? "Edit" : "Add"} Comment</h2>
        <label>Content*</label>
        <textarea id="commentContent" value={content} onChange={(e)=>setContent(e.target.value)}></textarea>
        <div style={{display: 'flex', gap: '10px'}}>
          <button id="submitCommentBtn" onClick={handleComment}>{isEditing ? "Save" : "Submit"} Comment</button>
          {isEditing && <button onClick={onClose}>Cancel</button>}
        </div>
    </div>
    </>
  )
}

function findParentPost(comment, comments, posts) {
  while (comment.parentModel === "Comment") {
    comment = comments.find(c => c._id===comment.parent);
  }
  return posts.find(p=>p._id===comment.parent)._id;
}


function checkHyperLink(value) {
  const regex = new RegExp(/\[(.*?)\]\((.*?)\)/g);
  const matches = [...value.matchAll(regex)];
  for (const entry of matches) {
    if (!entry[1]) {
      alert("Link name cannot be empty.");
      return "";
    }
    if (!entry[2]) {
      alert("Link reference cannot be empty.");
      return "";
    }
    if (!entry[2].startsWith("https://") && !entry[2].startsWith("http://")) {
      alert("Link reference must start with either https:// or http://.");
      return "";
    }
  }
  return value;
}

function renderWithLinks(text) {
  const regex = /\[(.*?)\]\((.*?)\)/g;
  const parts = text.split(regex);

  return parts.map((part, i) => {
    if (i % 3 === 1) {
      const url = parts[i + 1];
      return <a key={i} href={url} className="contenturl">{part}</a>;
    }
    if (i % 3 === 2) return null;
    return part;
  });
}