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
    const payload = {
        userId: user._id,
        email: user.email,
        displayName: user.displayName,
        isAdmin: user.admin || false,
        joined: user.joined, 
        communities: user.communities
    };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.json({
        _id: user._id,
        email: user.email,
        displayName: user.displayName,
        firstName: user.firstName,
        lastName: user.lastName,
        admin: user.admin,
        communities: user.communities
    });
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
  const user = await User.findById(req.user.userId);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  res.json({
    _id: user._id,
    email: user.email,
    displayName: user.displayName,
    firstName: user.firstName,
    lastName: user.lastName,
    admin: user.admin || false,
    communities: user.communities
  });
});


app.get("/comments", async (req, res) => {
    const comments = await Comment.find();
    res.json(comments);
});
app.post("/comments", async (req, res)=> {
    const newComment = new Comment(req.body);
    if(!newComment.content) {
        res.status(400).json({ error: "Content is required" });
        return;
    }
    if(newComment.content.length>500) {
        res.status(400).json({ error: "Content must be under 500 characters"});
        return;
    }
    if(!newComment.commentedBy) {
        res.status(400).json({ error: "Username is required" });
        return;
    }
    const result = await newComment.save();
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
app.post("/posts", async(req,res)=>{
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
    if (!newPost.postedBy) {
      res.status(400).json({error:"Username required."});
      return;
    }
    //linkflair
    const result = await newPost.save();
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

app.put("/posts/vote", authenticate, async (req, res) => {
    const { id, vote } = req.body;
    const user = await User.findById(req.user.userId);
    if(user.reputation<50) {
        return res.status(401).json({error: "Users with reputation below 50 cannot vote"});
    }
    const voted = user.voted.find(i => i.item.toString()===id);
    const p = await Post.findById(id);
    const users = await User.find();
    const jUserId = users.find(u=>u.displayName===p.postedBy);
    let post;
    if (voted) {
        if(voted.value===vote) {
            await User.findByIdAndUpdate(
                req.user.userId,
                {$pull: {voted:{item:id}}}
            )
            await User.findByIdAndUpdate(
                jUserId,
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
                    _id: req.user.userId,
                    "voted.item": id
                },
                {$set: {"voted.$.value":vote}}
            )
            await User.findByIdAndUpdate(
                jUserId,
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
            req.user.userId,
            {$push: {
                voted: {
                    item: id,
                    itemModel: "Post",
                    value: vote
                }
            }}
        )
        await User.findByIdAndUpdate(
                jUserId,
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
    const user = await User.findById(req.user.userId);
    if(user.reputation<50) {
        return res.status(401).json({error: "Users with reputation below 50 cannot vote"});
    }
    const c = await Comment.findById(id);
    const users = await User.find();
    const jUserId = users.find(u=>u.displayName===c.commentedBy);
    const voted = user.voted.find(i => i.item.toString()===id);
    let comment;
    if (voted) {
        if(voted.value===vote) {
            await User.findByIdAndUpdate(
                req.user.userId,
                {$pull: {voted:{item:id}}}
            )
            await User.findByIdAndUpdate(
                jUserId,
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
                    _id: req.user.userId,
                    "voted.item": id
                },
                {$set: {"voted.$.value":vote}}
            )
            await User.findByIdAndUpdate(
                jUserId,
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
            req.user.userId,
            {$push: {
                voted: {
                    item: id,
                    itemModel: "Comment",
                    value: vote
                }
            }}
        )
        await User.findByIdAndUpdate(
                jUserId,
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
    newCommunity.members.push(req.user.displayName);
    const result = await newCommunity.save();
    const user = await User.findByIdAndUpdate(req.user.userId,
        {$push:{communities:result._id},
        $push:{communitiesCreated:result._id}}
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
    let user = await User.findById(req.user.userId);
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
    res.json({user: {
        _id: user._id,
        email: user.email,
        displayName: user.displayName,
        firstName: user.firstName,
        lastName: user.lastName,
        admin: user.admin,
        communities: user.communities
    }, communities: communities});
})

app.listen(8000, () => {console.log("Server listening on port 8000...");});
