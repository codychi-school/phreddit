require('dotenv').config();
// Run this script to launch the server.
// The server should run on localhost port 8000.
// This is where you should start writing server-side code for this application.
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const Community = require("./models/communities");
const Post = require("./models/posts");
const Comment = require("./models/comments");
const LinkFlair = require("./models/linkflairs");
const User = require("./models/users");
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');

const JWT_SECRET = process.env.JWT_SECRET;

const validEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const sanitizeUser = (user) => {
  if (!user) return null;
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.password;
  return obj;
};

const sanitizeUsers = (users) => {
  return users.map((user) => sanitizeUser(user));
};

const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/phreddit")
.then(() => {
  console.log("MongoDB connected");
})
.catch((err) => {
  console.error("MongoDB connection error:", err);
});

const app = express();
app.use(cookieParser());
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));
app.use(express.json());

const authenticate = (req, res, next) => {
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};

app.get("/", function (req, res) {
    console.log("Get request received at '/'");
    res.send("Hello Phreddit!")
});

app.get("/users", authenticate, async (req, res) => {
    const users = await User.find();
    res.json(sanitizeUsers(users));
});

app.get("/user/:id", authenticate, async (req, res) => {
    try {
        const userDoc = await User.findById(req.params.id);
        if (!userDoc) {
            return res.status(404).json({ error: "User not found" });
        }
        res.json(sanitizeUser(userDoc));
    } catch (err) {
        res.status(400).json({ error: "Failed to fetch user" });
    }
});

app.post("/users", async (req, res)=> {
    const newUser = new User(req.body);
    if(!newUser.firstName) {
        res.status(400).json({ error: "First name is required" });
        return;
    }
    if(!newUser.lastName) {
        res.status(400).json({ error: "Last name is required"});
        return;
    }
    if(!newUser.displayName) {
        res.status(400).json({ error: "Display name is required" });
        return;
    }
    if(!newUser.password) {
        res.status(400).json({ error: "password is required" });
        return;
    }
    if(!newUser.email) {
        res.status(400).json({ error: "Email is required" });
        return;
    }
    if(!validEmail(newUser.email)) {
        res.status(400).json({error: "Email is not valid"});
        return;
    }
    const pass = newUser.password.toLowerCase();
    const first = newUser.firstName.toLowerCase();
    const last = newUser.lastName.toLowerCase();
    const display = newUser.displayName.toLowerCase();
    const emailName = newUser.email
    .substring(0, newUser.email.indexOf('@'))
    .toLowerCase();
    if(pass.includes(first)||pass.includes(last)||pass.includes(display)||pass.includes(emailName)) {
      res.status(400).json({error: "Password contains sensitive information"});
      return;
    }
    const hashedPassword = await bcrypt.hash(newUser.password, 10);
    newUser.password= hashedPassword;
    console.log(newUser.voted);
    const result = await newUser.save();
    const users = await User.find();
    res.json(sanitizeUsers(users));
});

app.post("/login", async (req,res)=> {
    const {email, password} = req.body;
    if(!email) {
        return res.status(400).json({ error: "Email required" });
        return;
    }
    if(!password) {
        return res.status(400).json({ error: "Password required" });
        return;
    }

    const user = await User.findOne({ email });
    if (!user) {
        return res.status(401).json({ error: "Invalid email" });
    }
    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        return res.status(401).json({ error: "Invalid password" });
    }
    const payload = sanitizeUser(user);
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.json(sanitizeUser(user));
});

app.post("/logout", (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: 'none',
    secure: true
  });
  res.json({ message: "Logged out" });
});

app.get("/me", authenticate, async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  res.json(sanitizeUser(user));
});


app.get("/comments", async (req, res) => {
    const comments = await Comment.find();
    res.json(comments);
});
app.post("/comments", authenticate, async (req, res)=> {
    const newComment = new Comment(req.body);
    if(!newComment.content) {
        res.status(400).json({ error: "Content is required" });
        return;
    }
    if(newComment.content.length>500) {
        res.status(400).json({ error: "Content must be under 500 characters"});
        return;
    }
    newComment.commentedBy = req.user.displayName;
    const result = await newComment.save();
    await User.findByIdAndUpdate(req.user._id,
        {$push:{comments:result._id}}
    );
    const comments = await Comment.find();
    res.json({
        comments: comments,
        savedCommentID: result._id
    });
});
app.put("/comments", async(req,res)=>{
    const comment = await Comment.findByIdAndUpdate(
        req.body.commentID,
        {$push: {commentIDs:req.body.id}}
    );
    const comments = await Comment.find();
    res.json(comments)
})
app.delete("/comment", authenticate, async (req, res) => {
    try {
        const comment = await Comment.findById(req.body._id);
        const posts = await Post.find();
        const post = posts.find(p=>p.commentIDs.some(id => id.equals(comment._id)));
        async function deleteComments(comment) {
            for (const c of comment.commentIDs) {
                const child = await Comment.findById(c);
                if (child) {
                    await deleteComments(child);
                }
            }
            await User.findByIdAndUpdate(
                req.user._id,
                { $pull: { comments: comment._id } }
            );
            await Post.findByIdAndUpdate(
                post._id,
                { $pull: { commentIDs: comment._id } }
            );
            if (comment.parentModel === "Comment") {
                await Comment.findByIdAndUpdate(
                    comment.parent,
                    { $pull: { commentIDs: comment._id } }
                );
            } else {
                await Post.findByIdAndUpdate(
                    post._id,
                    { $pull: { directCommentIDs: comment._id } }
                );
            }
            await Comment.findByIdAndDelete(comment._id);
        }
        const user = await User.findById(req.user._id)
        await deleteComments(comment);
        const comments = await Comment.find();
        res.json({user:user, comments:comments});
    } catch (err) {
        res.status(400).json({error:"Failed to delete comment"});
    }
})

app.get("/linkFlairs", async (req, res) => {
    const linkFlairs = await LinkFlair.find();
    res.json(linkFlairs);
});
app.post("/linkFlairs", async(req,res)=>{
    const newLinkFlair = new LinkFlair(req.body);
    if (newLinkFlair.content.length>30) {
      res.status(400).json({error:"Flair must be less than 30 characters."});
      return;
    }
    const result = await newLinkFlair.save();
    const linkflairs = await LinkFlair.find();
    res.json({
        linkFlairs: linkflairs,
        id: result._id
    });
});

app.get("/posts", async (req, res) => {
    // console.log(Post.find({ linkFlairID: req.query.flairName }));
    const search = req.query.search;
    try{
        let posts = await Post.find();
        const allComments = await Comment.find();
        const commentMap = {};
        allComments.forEach(c => {
        commentMap[c._id.toString()] = c;
        });
        if(search) {
            let searchTerms = search.toLowerCase().split(/\s+/);
            posts = posts.filter(post => 
                postMatchesSearch(post, searchTerms, commentMap)
            );
        }
        res.json(posts);
    } catch (err) {
        console.log(err);
    }
});
app.post("/posts", authenticate, async(req,res)=>{
    const newPost = new Post(req.body);
    if (!newPost.title) {
      res.status(400).json({error: "Title is required."});
      return;
    }
    if (newPost.title.length > 100) {
      res.status(400).json({error:"Title must be less than 100 characters."});
      return;
    }
    if (!newPost.content) {
      res.status(400).json({error:"Post content required."});
      return;
    }
    newPost.postedBy = req.user.displayName;
    const result = await newPost.save();
    await User.findByIdAndUpdate(req.user._id,
        {$push:{posts:result._id}}
    );
    const posts = await Post.find();
    res.json({
        posts: posts,
        savedPostID: result._id
    });
})
app.put("/posts", async(req,res)=>{
    const post = await Post.findByIdAndUpdate(
        req.body.postID,
        {$push: {commentIDs:req.body.id},
        $inc: { commentCount: 1 }}
        
    );
    if(req.body.parent) {
        const direct = await Post.findByIdAndUpdate(
            req.body.postID,
            {$push: {directCommentIDs:req.body.id}}
        )
    }
    const posts = await Post.find();
    res.json(posts)
});
app.put("/posts/views", async(req,res)=>{
    const post = await Post.findByIdAndUpdate(
        req.body.postID,
        {$inc: {views:1}}
    );
    const posts = await Post.find();
    res.json(posts)
});
app.delete("/post", authenticate, async (req, res) => {
    try {
        const post = req.body;
        for(const c of post.commentIDs) {
            await Comment.findByIdAndDelete(c);
        }
        const user = await User.findByIdAndUpdate(
            req.user._id,
            {$pull: {posts:post._id}},
            {returnDocument: "after"}
        )
        await Post.findByIdAndDelete(post._id);
        const posts = await Post.find();
        res.json({user:user, posts:posts});
    } catch (err) {
        res.status(400).json({error:"Failed to delete post"});
    }
})

app.put("/posts/vote", authenticate, async (req, res) => {
    const { id, vote } = req.body;
    const user = await User.findById(req.user._id);
    if(user.reputation<50) {
        return res.status(401).json({error: "Users with reputation below 50 cannot vote"});
    }
    const voted = user.voted.find(i => i.item.toString()===id);
    const p = await Post.findById(id);
    const users = await User.find();
    const j_id = users.find(u=>u.displayName===p.postedBy);
    let post;
    if (voted) {
        if(voted.value===vote) {
            await User.findByIdAndUpdate(
                req.user._id,
                {$pull: {voted:{item:id}}}
            )
            await User.findByIdAndUpdate(
                j_id,
                {$inc: {reputation:(vote>0)?-5:10}}
            )
            if (vote === 1) {
                post=await Post.findByIdAndUpdate(id, {
                    $inc: { upvotes: -1 }
                },{ returnDocument: 'after' });
            } else {
                post=await Post.findByIdAndUpdate(id, {
                    $inc: { downvotes: -1 }
                },{ returnDocument: 'after' });
            }
        } else {
            await User.findOneAndUpdate(
                {
                    _id: req.user._id,
                    "voted.item": id
                },
                {$set: {"voted.$.value":vote}}
            )
            await User.findByIdAndUpdate(
                j_id,
                {$inc: {reputation:(vote>0)?15:-15}}
            )
            post=await Post.findByIdAndUpdate(
                id,
                {$inc: {upvotes: vote, downvotes: -vote}},
                { returnDocument: 'after' }
            )
        }
    } else {
        await User.findByIdAndUpdate(
            req.user._id,
            {$push: {
                voted: {
                    item: id,
                    itemModel: "Post",
                    value: vote
                }
            }}
        )
        await User.findByIdAndUpdate(
                j_id,
                {$inc: {reputation:(vote>0)?5:-10}}
            )
        if (vote === 1) {
            post=await Post.findByIdAndUpdate(id, {
                $inc: { upvotes: 1 }
            },{ returnDocument: 'after' });
        } else {
            post=await Post.findByIdAndUpdate(id, {
                $inc: { downvotes: 1 }
            },{ returnDocument: 'after' });
        }
    }
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }
    res.json(post);
});

app.put("/comments/vote", authenticate, async (req, res) => {
    const { id, vote } = req.body;
    const user = await User.findById(req.user._id);
    if(user.reputation<50) {
        return res.status(401).json({error: "Users with reputation below 50 cannot vote"});
    }
    const c = await Comment.findById(id);
    const users = await User.find();
    const j_id = users.find(u=>u.displayName===c.commentedBy);
    const voted = user.voted.find(i => i.item.toString()===id);
    let comment;
    if (voted) {
        if(voted.value===vote) {
            await User.findByIdAndUpdate(
                req.user._id,
                {$pull: {voted:{item:id}}}
            )
            await User.findByIdAndUpdate(
                j_id,
                {$inc: {reputation:(vote>0)?-5:10}}
            )
            if (vote === 1) {
                comment=await Comment.findByIdAndUpdate(id, {
                    $inc: { upvotes: -1 }
                },{ returnDocument: 'after' });
            } else {
                comment=await Comment.findByIdAndUpdate(id, {
                    $inc: { downvotes: -1 }
                },{ returnDocument: 'after' });
            }
        } else {
            await User.findOneAndUpdate(
                {
                    _id: req.user._id,
                    "voted.item": id
                },
                {$set: {"voted.$.value":vote}}
            )
            await User.findByIdAndUpdate(
                j_id,
                {$inc: {reputation:(vote>0)?15:-15}}
            )
            comment=await Comment.findByIdAndUpdate(
                id,
                {$inc: {upvotes: vote, downvotes: -vote}},
                { returnDocument: 'after' }
            )
        }
    } else {
        await User.findByIdAndUpdate(
            req.user._id,
            {$push: {
                voted: {
                    item: id,
                    itemModel: "Comment",
                    value: vote
                }
            }}
        )
        await User.findByIdAndUpdate(
                j_id,
                {$inc: {reputation:(vote>0)?5:-10}}
            )
        if (vote === 1) {
            comment=await Comment.findByIdAndUpdate(id, {
                $inc: { upvotes: 1 }
            },{ returnDocument: 'after' });
        } else {
            comment=await Comment.findByIdAndUpdate(id, {
                $inc: { downvotes: 1 }
            },{ returnDocument: 'after' });
        }
    }
    if (!comment) {
      return res.status(404).json({ error: "Comment not found" });
    }
    res.json(comment);
});

function postMatchesSearch(post, terms, comments) {
  const text = (post.title + " " + post.content).toLowerCase();
  return terms.some(term => {
    const regex = new RegExp(`\\b${term}\\b`, "i");
    return regex.test(text) || post.commentIDs.some(cid => commentContainsTerm(cid, [term], comments));
  });
}
function commentContainsTerm(commentID, terms, comments) {
  const comment = comments[commentID.toString()];
  if (!comment) return false;
  const text = comment.content.toLowerCase();
  return terms.some(term => new RegExp(`\\b${term}\\b`, "i").test(text) ||
    comment.commentIDs.some(replyID => commentContainsTerm(replyID, [term], comments))
  );
}

app.get("/communities", async (req, res) => {
    try {
    const communities = await Community.find();
    res.json(communities);
    } catch(err) {
        console.log(err);
    }
});
app.get("/communities/:id", async (req, res) => {
    try {
        const communities = await Community.findById(req.params.id);
        const posts = await Post.find({ _id: { $in: communities.postIDs } });
        res.json(posts);
    } catch(err) {
        console.log(err);
    }
});
app.post("/communities", authenticate, async (req,res) => {
    const newCommunity = new Community(req.body);
    if (!newCommunity.name) {
      res.status(400).json({error: "Community name is required."});
      return;
    }
    if (newCommunity.name.length > 100) {
      res.status(400).json({error: "Community name must be less than 100 characters."});
      return;
    }
    const existingCommunity = await Community.findOne({name: newCommunity.name});
    if (existingCommunity) {
      res.status(400).json({error: "Community name already exists."});
      return;
    }
    if (!newCommunity.description) {
      res.status(400).json({error: "Description is required."});
      return;
    }
    if (newCommunity.description.length > 500) {
      res.status(400).json({error: "Description must be less than 500 characters."});
      return;
    }
    if (!newCommunity.members) {
      newCommunity.members = [];
    }
    newCommunity.members.push(req.user._id);
    const result = await newCommunity.save();
    await User.findByIdAndUpdate(req.user._id,
        {$push:{communities:result._id, communitiesCreated:result._id}}
    );
    const communities = await Community.find();
    res.json(communities);
});
app.put("/communities", async(req,res)=>{
    const community = await Community.findByIdAndUpdate(
        req.body.communityID,
        {$push:{postIDs:req.body.id}}
    );
    const communities = await Community.find();
    res.json(communities);
});
app.put("/communities/user", authenticate, async(req,res) =>{
    let user = await User.findById(req.user._id);
    if(user.communities.includes(req.body._id)) {
        await Community.findByIdAndUpdate(
            req.body._id,
            {$pull:{members:user._id},
            $inc:{memberCount:-1}},
            {returnDocument: "after"}
        )
        user = await User.findByIdAndUpdate(
            user._id,
            {$pull:{communities:req.body._id}},
            {returnDocument: "after"}
        )
    } else {
        await Community.findByIdAndUpdate(
            req.body._id,
            {$push:{members:user._id},
            $inc:{memberCount:1}},
            {returnDocument: "after"}
        )
        user = await User.findByIdAndUpdate(
            user._id,
            {$push:{communities:req.body._id}},
            {returnDocument: "after"}
        )
    }
    const communities = await Community.find();
    res.json({user: sanitizeUser(user), communities: communities});
})
app.put("/communities/:id", authenticate, async (req, res) => {
    try {
        const { name, description } = req.body;
        const updatedCommunity = await Community.findByIdAndUpdate(
            req.params.id,
            { name, description },
            { returnDocument: "after" }
        );
        res.json(updatedCommunity);
    } catch (err) {
        res.status(400).json({ error: "Failed to update community" });
    }
});
app.delete("/community", authenticate, async (req, res) => {
    try {
        const community = req.body;
        console.log(community);
        for(const p of community.postIDs) {
            const post = await Post.findById(p);
            for(const c of post.commentIDs) {
                await Comment.findByIdAndDelete(c);
            }
            await Post.findByIdAndDelete(p);
        }
        const user = await User.findByIdAndUpdate(
            req.user._id,
            {$pull: {communities:community._id, communitiesCreated:community._id}},
            {returnDocument: "after"}
        )
        await Community.findByIdAndDelete(community._id);
        const communities = await Community.find();
        res.json({user:user, communities:communities});
    } catch (err) {
        res.status(400).json({error:"Failed to delete community"});
    }
})

app.delete("/user", authenticate, async (req, res) => {
    try {
        const targetUserId = req.body._id;
        if (!req.user.admin) {
            return res.status(400).json({error: "Not permitted to delete"});
        }
        const targetUser = await User.findById(targetUserId);
        if (!targetUser) {
            return res.status(404).json({error: "User not found"});
        }
        for (const cId of targetUser.communitiesCreated) {
            const community = await Community.findById(cId);
            if (community) {
                for (const p of community.postIDs) {
                    const post = await Post.findById(p);
                    if (post) {
                        for (const c of post.commentIDs) {
                            await Comment.findByIdAndDelete(c);
                        }
                        await Post.findByIdAndDelete(p);
                    }
                }
                await Community.findByIdAndDelete(cId);
            }
        }
        for (const pId of targetUser.posts) {
            const post = await Post.findById(pId);
            if (post) {
                for (const c of post.commentIDs) {
                    await Comment.findByIdAndDelete(c);
                }
                await Post.findByIdAndDelete(pId);
            }
        }
        for (const cId of targetUser.comments) {
            await Comment.findByIdAndDelete(cId);
        }
        await User.findByIdAndDelete(targetUserId);
        const users = await User.find();
        const communities = await Community.find();
        const posts = await Post.find();
        const comments = await Comment.find();
        res.json({ users: users.map(sanitizeUser), communities, posts, comments });
    } catch (err) {
        res.status(400).json({error: "Failed to delete user"});
    }
})

app.put("/posts/:id", authenticate, async (req, res) => {
    try {
        const { title, content, linkFlairID } = req.body;
        const updatedPost = await Post.findByIdAndUpdate(
            req.params.id,
            { title, content, linkFlairID },
            { returnDocument: "after" }
        );
        res.json(updatedPost);
    } catch (err) {
        res.status(400).json({ error: "Failed to update post" });
    }
});

app.put("/comments/:id", authenticate, async (req, res) => {
    try {
        const { content } = req.body;
        const updatedComment = await Comment.findByIdAndUpdate(
            req.params.id,
            { content },
            { returnDocument: "after" }
        );
        res.json(updatedComment);
    } catch (err) {
        res.status(400).json({ error: "Failed to update comment" });
    }
});



app.listen(8000, () => {console.log("Server listening on port 8000...");});
