// Post Document Schema
const mongoose = require("mongoose");

const postSchema = new mongoose.Schema({
  community: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "Community"
  },
  title: {
    type: String,
    required: true,
    maxlength: [100, "Post title must not be more than 100 characters"]
  },
  content: {
    type: String,
    required: true
  },
  linkFlairID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "LinkFlair"
  },
  postedBy: {
    type: String,
    required: true
  },
  postedDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  views: {
    type: Number,
    required: true,
    default: 0
  },
  upvotes: {
    type: Number,
    default: 0
  },
  downvotes: {
    type: Number,
    default:0
  },
  directCommentIDs: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Comment"
  }],
  commentIDs: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Comment"
  }],
  commentCount: Number,
  url: String
});

postSchema.pre("save", async function () {
  this.commentCount = this.commentIDs.length;
  this.url = `/posts/${this._id}`;
});

module.exports = mongoose.model("Post", postSchema);