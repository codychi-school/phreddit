// Run this script to launch the server.
// The server should run on localhost port 8000.
// This is where you should start writing server-side code for this application.
const express = require('express');
const cors = require('cors');
const Community = require("./models/communities");
const Post = require("./models/posts");
const Comment = require("./models/comments");
const LinkFlair = require("./models/linkflairs");
const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/phreddit", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log("MongoDB connected");
})
.catch((err) => {
  console.error("MongoDB connection error:", err);
});

const app = express();
app.use(cors());
app.use(express.json());



app.get("/", function (req, res) {
    console.log("Get request received at '/'");
    res.send("Hello Phreddit!")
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
        {$push: {commentIDs:req.body.id}}
    );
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
app.post("/communities", async (req,res) => {
    const newCommunity = new Community(req.body);
    if (!newCommunity.name) {
      res.status(400).json({error: "Community name is required."});
      return;
    }
    if (newCommunity.name.length > 100) {
      res.status(400).json({error: "Community name must be less than 100 characters."});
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
    if(!newCommunity||newCommunity.members.length==0) {
      res.status(400).json({error: "Username is required"});
      return;
    }
    const result = await newCommunity.save();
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

app.listen(8000, () => {console.log("Server listening on port 8000...");});
