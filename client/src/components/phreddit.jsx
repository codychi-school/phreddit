import {useState, useEffect, useRef} from 'react';
import axios from 'axios';
import Timestamp from './timestamp';
import VoteButtons from './VoteButtons'

const sortByNewest = (posts) => {
  return [...posts].sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate));
};
const validEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};
axios.defaults.withCredentials = true;

export default function Phreddit() {
    const [posts, setPosts] = useState([]);
    const [communities, setCommunity] = useState([]);
    const [linkFlairs, setLinkFlairs] = useState([]);
    const [comments, setComments] = useState([]);
    const [user, setUser] = useState(null)
    const [users, setUsers] = useState([]);
    const [view, setView] = useState("");
    const [search, setSearch] = useState("");
    
    useEffect(() => {
      axios.get("http://127.0.0.1:8000/communities")
      .then((res)=>{
        setCommunity(res.data);
      })
      .catch((err)=>{
        console.log(err)
      })
    }, []);

    useEffect(() => {
      axios.get("http://127.0.0.1:8000/posts")
      .then((res)=>{
        setPosts(sortByNewest(res.data));
      })
      .catch((err)=>{
        console.log(err)
      })
    }, []);

    useEffect(() => {
      axios.get("http://127.0.0.1:8000/linkFlairs")
      .then((res)=>{
        setLinkFlairs(res.data);
      })
      .catch((err)=>{
        console.log(err)
      })
    }, []);

    useEffect(() => {
      axios.get("http://127.0.0.1:8000/comments")
      .then((res)=>{
        setComments(res.data);
      })
      .catch((err)=>{
        console.log(err)
      })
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
    const selectedPost = posts.find(p => p._id === view);
    const selectedCommunity = communities.find(c=>c._id===view);
    const selectedComment = comments.find(c=>c._id===view);
  return (
    <>
      {(!user)&&(view==="Welcome"||view==="")&&<Welcome view={view} setView={setView} user={user} setUser={setUser}/>}
      {(!user||user==="Guest")&&view==="Register"&&<Register view={view} setView={setView} users={users} setUsers={setUsers}/>}
      {(!user||user==="Guest")&&view==="Login"&&<Login view={view} setView={setView} user={user} setUser={setUser}/>}
      {user&&view!=="Register"&&view!=="Login"&&
      <div>
      <Header view={view} setView={setView} posts={posts} setPosts={setPosts}
      search={search} setSearch={setSearch} communities={communities} setCommunity={setCommunity}
      user={user} setUser={setUser}/>
      <hr/>
      <div id="main">
        <NavBar view={view} setView={setView} communities={communities} setCommunity={setCommunity}
        posts={posts} setPosts={setPosts} search={search} setSearch={setSearch} user={user} setUser={setUser}/>
        <div id="divider"/>
        {(view===""||view.startsWith("p")||selectedCommunity)&&(<Content view={view} setView={setView} 
        posts={posts} setPosts={setPosts} communities={communities} setCommunity={setCommunity}
        linkFlairs={linkFlairs} setLinkFlairs={setLinkFlairs}
        comments={comments} setComments={setComments}
        search={search} setSearch={setSearch}/>)}
        {view==="NewPost"&&(<NewPost posts={posts} setPosts={setPosts}
        communities={communities} setCommunity={setCommunity}
        linkFlairs={linkFlairs} setLinkFlairs={setLinkFlairs}
        view={view} setView={setView}/>)}
        {view==="NewCommunity"&&(<NewCommunity communities={communities} setCommunity={setCommunity}
        view={view} setView={setView}/>)}
        {(selectedPost||selectedComment)&&<NewComment posts={posts} setPosts={setPosts}
        comments={comments} setComments={setComments}
        view={view} setView={setView}/>}
      </div>
      </div>}
    </>
  );
}

function Welcome(props) {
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
                        <button id="registerBtn" onClick={()=>props.setView("Register")}>
                            Register as new user
                        </button>
                        <button id="loginBtn" onClick={()=>props.setView("Login")}>
                            Log in
                        </button>
                        <button id="guestBtn" className="guest-btn" onClick={()=>{
                            props.setUser("Guest");
                            props.setView("");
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

function Register(props) {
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
      if(password.contains(first)||password.contains(last)||
      password.contains(display)||password.contains(email.substring(0, email.indexOf('@')))) {
        alert("Password contains sensitive information");
        return;
      }
      const newUser = {
        firstName: first,
        lastName: last,
        displayName: display,
        password,
        email,
        communities:[]
      }
      try{
        const res = await axios.post("http://127.0.0.1:8000/users", newUser)
        props.setUsers(res.data);
      } catch(e) {
        console.log(e);
      }
      props.setView("Welcome");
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

function Login(props) {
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
            props.setUser(res.data);
            props.setView("");
        } catch(e) {
            const status = e.response.status;
            const errorMessage = e.response.data.error;
            alert(`Login failed: ${errorMessage} (Status ${status})`);
        }
    }
    return (
    <>
    <div id="registerForm">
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

function Header(props) {
  return (
    <>
      <div id="header" className="phreddit">
        <h1 id="logo" onClick={()=>{
          props.setView("");
          props.setSearch("");
          if(props.user==="Guest") props.setUser();
          axios.get("http://127.0.0.1:8000/posts")
          .then((res)=>{
            props.setPosts(sortByNewest(res.data));
          })
          .catch((err)=>{
            console.log(err)
          });
          axios.get("http://127.0.0.1:8000/communities")
          .then((res)=>{
            props.setCommunity(res.data);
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
              props.setPosts(sortByNewest(res.data));
              props.setSearch(e.target.value);
            })
            .catch((err)=>{
              console.log(err)
            })
          }
        }}/>
        <button id="postButton" onClick={()=>{
            if(props.user!=="Guest")props.setView("NewPost")
        }}
          className={props.view==="NewPost"?"active-link":""}>Create Post</button>
        <button id="userButton" onClick={()=>{
            if(props.user!=="Guest") {

            }
        }}>{props.user==="Guest"?"Guest":props.user.displayName}</button>
        {props.user!=="Guest"&&<button id="logout" onClick={async ()=>{
            await axios.post("http://127.0.0.1:8000/logout");
            props.setUser();
        }}>Log Out</button>}
      </div>
    </>
  );
}

function NavBar(props) {
  const isActive = props.view === ""&&!props.search;
  return (
    <>
    <div id="navbar">
      <a id="home" onClick={()=>{
        props.setView("");
        props.setSearch("");
        axios.get("http://127.0.0.1:8000/posts")
        .then((res)=>{
          props.setPosts(sortByNewest(res.data));
        })
        .catch((err)=>{
          console.log(err)
        });
        axios.get("http://127.0.0.1:8000/communities")
        .then((res)=>{
          props.setCommunity(res.data);
        })
        .catch((err)=>{
          console.log(err)
        });
      }}
      className={isActive ? "active-link" : ""}>Home</a>
      <hr/>
      <h2>Communities</h2>
      <button id="createCommunity" onClick={()=>{
        if(props.user!=="Guest")props.setView("NewCommunity")
    }}
        className={props.view==="NewCommunity"?"active-link":""}>Create Community</button>
      <Communities communities={props.communities} setCommunity={props.setCommunity} 
      posts={props.posts} setPosts={props.setPosts}
      view={props.view} setView={props.setView} user={props.user}/>
    </div>
    </>
  )
}

function Communities(props) {
    const selectedCommunity = props.communities.find(c=>c._id===props.view);
    const sortedCommunities = [...props.communities].sort((a, b) => {
    const userIsLoggedIn = props.user!=="Guest" && Array.isArray(props.user.communities);
        if (!userIsLoggedIn) return 0;
        const aJoined = props.user.communities.includes(a._id);
        const bJoined = props.user.communities.includes(b._id);

        if (aJoined && !bJoined) return -1;
        if (!aJoined && bJoined) return 1;
        return 0;
    });
  return (
    <>
    <div id="communities">
      {props.communities.map((community)=> (
        <a key={community._id} onClick={()=>{
          axios.get(`http://127.0.0.1:8000${community.url}`)
          .then((res)=>{
            props.setPosts(sortByNewest(res.data));
            props.setView(community._id);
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

function Content(props) {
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
  const selectedPost = props.posts.find(p => p._id === props.view.substring(1));
  const selectedCommunity = props.communities.find(c=>c._id===props.view);
  return (
    <>
    <div id="content">
      <div id="postHeader">
        {!props.search&&
        props.view===""&&props.posts.length==allPosts.length&&<h2 id="pageHeader">All Posts</h2>}
        {selectedCommunity&&
        <div>
          <h2 id="pageHeader">{selectedCommunity.name}</h2>
          <p>{renderWithLinks(selectedCommunity.description)}</p>
        </div>}
        {props.view===""&&props.search&& (
          <div>
            <h2 id="pageHeader">
              {props.posts.length === 0
                ? `No results found for: ${props.search}`
                : `Results for: ${props.search}`}
            </h2>
          </div>
        )}
        {(props.view===""||selectedCommunity)&&<div id="sortPostButtons">
          <button id="newestPosts" onClick={()=>{
            props.setPosts(
              [...props.posts].sort(
                (a, b) => new Date(b.postedDate) - new Date(a.postedDate)
              )
            );
          }}>Newest</button>
          <button id="oldestPosts" onClick={()=>{
            props.setPosts(
              [...props.posts].sort(
                (a, b) => new Date(a.postedDate) - new Date(b.postedDate)
              )
            );
          }}>Oldest</button>
          <button id="activePosts" onClick={()=>{
            props.setPosts(
              [...props.posts].sort(
                (a, b) => {
                  const dateA = getPostActivityDate(a, props.comments);
                  const dateB = getPostActivityDate(b, props.comments);
                  return dateB - dateA;
                }                  
              )
            );
          }}>Active</button>
        </div>}
      </div>
      
      {(props.view===""||selectedCommunity)&&<Posts posts={props.posts} setPosts={props.setPosts} 
      communities={props.communities} setCommunity={props.setCommunity}
      linkFlairs={props.linkFlairs} setlinkFlairs={props.setLinkFlairs}
      comments={props.comments} setComments={props.setComments}
      search={props.search} setSearch={props.setSearch}
      view={props.view} setView={props.setView}/>}
      {selectedPost &&(() => {
        const community = props.communities.find(c => c.postIDs.includes(selectedPost._id));
        return (
          <Post
            post={selectedPost}
            posts={props.posts}
            setPosts={props.setPosts}
            linkFlairs={props.linkFlairs} 
            setLinkFlairs={props.setLinkFlairs}
            community={community}
            view={props.view}
            setView={props.setView}
            comments={props.comments}
            setComments={props.setComments}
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

function Posts(props) {
    const selectedCommunity = props.communities.find(c=>c._id===props.view);
  return (
    <div id="posts">
      <hr />
      <div id="postCount">{props.posts.length} posts</div>
      {selectedCommunity && (
        <div id="memberCount">{selectedCommunity.memberCount} members</div>
      )}
      {props.posts
      .map((post) => {
        const community = props.communities.find(c => c.postIDs.includes(post._id));
        return (
          <div key={post._id} className="post" onClick={() => {props.setView("p"+post._id);}}>
            <VoteButtons
              model="Post"
              id={post._id}
              reputation={post.reputation}
              onVote={(newRep) => {
                props.setPosts(props.posts.map(p => p._id === post._id ? {...p, reputation: newRep} : p));
              }}
            />
            <div className="post-meta">
              {community?.name || "Unknown"} | {post.postedBy} | <Timestamp d={post.postedDate}/>
            </div>
            <div className="post-title">
              {post.title}
            </div>
            {post.linkFlairID && props.linkFlairs.find(f => f._id === post.linkFlairID) && (
              <div className="post-flair">
                {props.linkFlairs.find(f => f._id === post.linkFlairID).content}
              </div>
            )}
            <div className="post-preview">
              {renderWithLinks(post.content.substring(0, 80) + (post.content.length > 80 ? "..." : ""))}
            </div>
            <div className="post-stats">
              Views: {post.views} | Comments: {props.comments.length>0&&post.commentCount}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Post(props) {
  const hasRun = useRef(false);
  useEffect(() => {
    const updatePosts = async () =>{
      if(hasRun.current) return;
      hasRun.current = true;
      try {
        const res = await axios.put("http://127.0.0.1:8000/posts/views", {postID: props.post._id});
        props.setPosts(res.data);
      } catch (err) {
        console.log(err);
      }
    }
    updatePosts();
  }, []);
  const flairObj = props.post.linkFlairID
    ? props.linkFlairs.find(f => f._id === props.post.linkFlairID)
    : null;
  return (
    <div id="postView">
      
      <div className="post-meta">
        {props.community.name} | <Timestamp d={props.post.postedDate}/>
      </div>

      <div className="post-user">
        {props.post.postedBy}
      </div>

      <VoteButtons
        model="Post"
        id={props.post._id}
        reputation={props.post.reputation}
        onVote={(newRep) => {
          props.setPosts(props.posts.map(p => p._id === props.post._id ? {...p, reputation: newRep} : p));
        }}
      />

      <h2 className="post-title">
        {props.post.title}
      </h2>

      {flairObj && (
        <div className="post-flair">
          {flairObj.content}
        </div>
      )}

      <div className="post-content">
        {renderWithLinks(props.post.content)}
      </div>

      <div className="post-stats">
        Views: {props.post.views} | Comments: {props.post.commentCount}
      </div>

      <button
        className="commentButton"
        onClick={() => {props.setView(props.post._id);}}
      >
        Add a comment
      </button>
      <CommentList
        commentIDs={props.post.directCommentIDs}
        level={0}
        comments={props.comments}
        setComments={props.setComments}
        view={props.view}
        setView={props.setView}
      />

      <hr />

    </div>
  );
}
function CommentList({ commentIDs, level, comments, setComments, view, setView}) {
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
function Comment({ comment, level, comments, setComments, view, setView}) {
  return (
    <div style={{ marginLeft: `${level * 20}px`, marginTop: "10px" }}>
      <VoteButtons
        model="Comment"
        id={comment._id}
        reputation={comment.reputation}
        onVote={(newRep) => {
          setComments(comments.map(c => c._id === comment._id ? {...c, reputation: newRep} : c));
        }}
      />
      <div>
        {comment.commentedBy} | <Timestamp d={comment.commentedDate}/>
      </div>
      <div>{renderWithLinks(comment.content)}</div>
      <button className="replyButton" onClick={()=>{setView(comment._id);}}>Reply</button>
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

function NewPost(props) {
  const [community, setCommunity] = useState(props.communities[0].name);
  const [title, setTitle] = useState("");
  const [flair, setFlair] = useState("");
  const [newFlair, setNewFlair] = useState("");
  const [content, setContent] = useState("");
  const [username, setUsername] = useState("");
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
    if (!username) {
      alert("Username required.");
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
    let finalFlairID = props.linkFlairs.find(f=>f.content===flair);
    if (newFlair) {
      const flairObj = {
        content: newFlair
      };
      let flairID;
      try{
        const res = await axios.post("http://127.0.0.1:8000/linkFlairs", flairObj);
        props.setLinkFlairs(res.data.linkFlairs);
        flairID = res.data.id;
      } catch(err) {
        console.log(err);
      }
      finalFlairID = flairID;
    } else finalFlairID = finalFlairID._id;
    const hyperlinks = checkHyperLink(content);
    if(hyperlinks==="") return;
    const com = props.communities.find(
      c => c.name === community
    );
    const newPost = {
      community:com,
      title,
      content: hyperlinks,
      linkFlairID: finalFlairID,
      postedBy: username,
      postedDate: new Date(),
      directCommentIDs: [],
      commentIDs: [],
      views: 0
    };
    let savedPostID;
    try {
      const res = await axios.post("http://127.0.0.1:8000/posts", newPost);
      props.setPosts(sortByNewest(res.data.posts));
      savedPostID=res.data.savedPostID;
    } catch(err) {
      console.log(err);
    }

    
    try{
      const res = await axios.put("http://127.0.0.1:8000/communities", {communityID:com._id, id:savedPostID});
      props.setCommunity(res.data);
    } catch(err) {
      console.log(err);
    }
    props.setView("");
  }
  return (
    <>
    <div id="postForm">
      <h2>Create Post</h2>
      <label>Community*</label>
      <select id="postCommunity"
      value={community}
      onChange={(e) => setCommunity(e.target.value)}
      >
        {props.communities.map(c => 
          <option key={c._id}>{c.name}</option>
        )}
      </select>
      <label>Title*</label>
      <input id="postTitle"
      value={title}
      onChange={(e) => setTitle(e.target.value)}
      />
      <label>Existing Link Flair</label>
      <select id="flairSelect"
      value={flair}
      onChange={(e) => setFlair(e.target.value)}>
        <option value="">None</option>
        {props.linkFlairs.map(f =>
          <option key={f._id}>{f.content}</option>
        )}
      </select>
      <label>New Link Flair</label>
      <input id="newFlair"
      value={newFlair}
      onChange={(e) => setNewFlair(e.target.value)}
      />

      <label>Content*</label>
      <textarea id="postContent"
      value={content}
      onChange={(e) => setContent(e.target.value)}></textarea>

      <label>Username*</label>
      <input id="postUser"
      value={username}
      onChange={(e) => setUsername(e.target.value)}/>

      <button id="submitPostBtn" onClick={handlePost}>Submit Post</button>
    </div>
    </>
  )
}

function NewCommunity(props) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [username, setUsername] = useState("");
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
    if(!username) {
      alert("Username is required");
      return;
    }
    const hyperlinks = checkHyperLink(desc);
    if(hyperlinks==="") return;
    const newCommunity = {
      name,
      description: hyperlinks,
      postIDs: [],
      startDate: new Date(),
      members: [username]
    };
    try {
      const res = await axios.post("http://127.0.0.1:8000/communities", newCommunity)
      props.setCommunity(res.data);
    } catch(err) {
      console.log(err);
    }
    props.setView("");
  }
  return (
    <>
    <div id="communityForm">
      <h2>Create Community</h2>

      <label>Community Name*</label>
      <input id="communityName" type="text" 
      value = {name}
      onChange={(e)=>{setName(e.target.value)}}/>

      <label>Description*</label>
      <textarea id="communityDesc"
      value = {desc}
      onChange={(e)=>{setDesc(e.target.value)}}></textarea>

      <label>Creator Username*</label>
      <input id="communityUser" type="text"
      value = {username}
      onChange={(e)=>{setUsername(e.target.value)}}/>

      <button id="engenderBtn" onClick={handleCommunity}>Engender Community</button>
    </div>
    </>
  )
}

function NewComment(props) {

  const [content, setContent] = useState("");
  const [username, setUsername] = useState("");
  const selectedPost = props.posts.find(p => p._id === props.view);
  const selectedComment = props.comments.find(c=>c._id===props.view);
  let postA;
  if(selectedComment) postA = "p"+findParentPost(selectedComment, props.comments, props.posts);
  const handleComment = async () => {
    if(!content) {
      alert("Content is required");
      return;
    }
    if(content.length>500) {
      alert("Content must be under 500 characters");
      return;
    }
    if(!username) {
      alert("Username is required");
      return;
    }
    const hyperlinks = checkHyperLink(content);
    if(hyperlinks==="") return;
    const newComment = {
      parent: props.view,
      parentModel: selectedPost ? "Post" : "Comment",
      content: hyperlinks,
      commentIDs: [],
      commentedBy: username,
      commentedDate: new Date()
    };
    let savedCommentID;
    try {
      const res = await axios.post("http://127.0.0.1:8000/comments", newComment)
      const comments = res.data.comments;
      savedCommentID = res.data.savedCommentID;
      props.setComments(comments);
    } catch (err) {
      console.log(err);
    }
    
    if(selectedPost) {
      try {
        const res = await axios.put("http://127.0.0.1:8000/posts", {postID: selectedPost._id, id:savedCommentID, parent: true})
        props.setPosts(res.data);
      } catch (err) {
        console.log(err);
      }
    } else if(selectedComment) {
      try {
        const parentPost = findParentPost(selectedComment, props.comments, props.posts);
        const res = await axios.put("http://127.0.0.1:8000/comments", {commentID:selectedComment._id, id:savedCommentID})
        props.setComments(res.data);
        const res2 = await axios.put("http://127.0.0.1:8000/posts", {postID: parentPost, id:savedCommentID, parent: false})
        props.setPosts(res2.data);
      } catch (err) {
        console.log(err);
      }
    }
    selectedPost?props.setView("p"+selectedPost._id):props.setView(postA);
  }
  return (
    <>
    <div id='commentForm'>
        <h2>Add Comment</h2>
        <label>Content*</label>
        <textarea id="commentContent" value={content} onChange={(e)=>{setContent(e.target.value)}}></textarea>

        <label>Username*</label>
        <input id="commentUser" value={username} onChange={(e)=>{setUsername(e.target.value)}}/>

        <button id="submitCommentBtn" onClick={handleComment}>Submit Comment</button>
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