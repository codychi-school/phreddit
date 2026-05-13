// Comment Document Schema
const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema({
  parentModel: {
    type: String,
    required: true,
    enum: ["Post", "Comment"]
  },
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: "parentModel"
  },
  content: {
    type: String,
    required: true,
    maxlength: [500, "Comment content must not be more than 500 characters"]
  },
  commentIDs: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Comment"
  }],
  commentedBy: {
    type: String,
    required: true
  },
  commentedDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  upvotes: {
    type: Number,
    default: 0
  },
  downvotes: {
    type: Number,
    default:0
  },
  url: String
});

commentSchema.pre("save", async function () {
  this.url = `/comments/${this._id}`;
});

module.exports = mongoose.model("Comment", commentSchema);