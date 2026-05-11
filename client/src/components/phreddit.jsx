import {useState, useEffect} from 'react';
import axios from 'axios';
import Timestamp from './timestamp';

const sortByNewest = (posts) => {
  return [...posts].sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate));
};

export default function Phreddit() {
    const [posts, setPosts] = useState([]);
    const [communities, setCommunity] = useState([]);
    const [linkFlairs, setLinkFlairs] = useState([]);
    const [comments, setComments] = useState([]);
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
    const selectedPost = posts.find(p => p._id === view);
    const selectedCommunity = communities.find(c=>c._id===view);
    const selectedComment = comments.find(c=>c._id===view);
  return (
    <>
      <Header view={view} setView={setView} posts={posts} setPosts={setPosts}
      search={search} setSearch={setSearch} communities={communities} setCommunity={setCommunity}/>
      <hr/>
      <div id="main">
        <NavBar view={view} setView={setView} communities={communities} setCommunity={setCommunity}
        posts={posts} setPosts={setPosts} search={search} setSearch={setSearch}/>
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
        {selectedPost||selectedComment&&<NewComment posts={posts} setPosts={setPosts}
        comments={comments} setComments={setComments}
        view={view} setView={setView}/>}
      </div>
    </>
  );
}

function Header(props) {
  return (
    <>
      <div id="header" className="phreddit">
        <h1 id="logo" onClick={()=>{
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
        <button id="postButton" onClick={()=>{props.setView("NewPost")}}
          className={props.view==="NewPost"?"active-link":""}>Create Post</button>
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
      <button id="createCommunity" onClick={()=>{props.setView("NewCommunity")}}
        className={props.view==="NewCommunity"?"active-link":""}>Create Community</button>
      <Communities communities={props.communities} setCommunity={props.setCommunity} 
      posts={props.posts} setPosts={props.setPosts}
      view={props.view} setView={props.setView}/>
    </div>
    </>
  )
}

function Communities(props) {
    const selectedCommunity = props.communities.find(c=>c._id===props.view);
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
        {props.view===""||selectedCommunity&&<div id="sortPostButtons">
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
      
      {props.view===""&&<Posts posts={props.posts} setPosts={props.setPosts} 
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
        onClick={() => {props.setView("NewComment");}}
      >
        Add a comment
      </button>
      <CommentList
        commentIDs={props.post.commentIDs}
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
      commentIDs: [],
      views: 0
    };
    let savedPostID;
    try {
      const res = await axios.post("http://127.0.0.1:8000/posts", newPost);
      props.setPosts(res.data.posts);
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
      members: [username],
      memberCount: 1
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
        const res = await axios.put("http://127.0.0.1:8000/posts", {postID: selectedPost._id, id:savedCommentID})
        props.setPosts(res.data);
      } catch (err) {
        console.log(err);
      }
    } else if(selectedComment) {
      try {
        const parentPost = findParentPost(selectedComment);
        const res = await axios.put("http://127.0.0.1:8000/comments", {commentID:selectedComment._id, id:savedCommentID})
        props.setComments(res.data);
        const res2 = await axios.put("http://127.0.0.1:8000/posts", {postID: parentPost, id:savedCommentID})
        props.setPosts(res2.data);
      } catch (err) {
        console.log(err);
      }
    }
  }
  return (
    <>
    <div id='commentForm'>
        <h2>Add Comment</h2>
        <label>Content*</label>
        <textarea id="commentContent" value={content} onChange={(e)=>{setContent(e.target.value)}}></textarea>

        <label>Username*</label>
        <input id="commentUser" value={username} onChange={(e)=>{setUsername(e.target.value)}}/>

        <button id="submitCommentBtn" onClick={async ()=>{await handleComment(); selectedPost?props.setView("p"+selectedPost._id):props.setView("p"+findParentPost(selectedComment, props.comments, props.posts))}}>Submit Comment</button>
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