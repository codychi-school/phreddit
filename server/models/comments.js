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
  reputation: {
    type: Number,
    required: true,
    default: 0
  },
  url: String
});

commentSchema.pre("save", function (next) {
  this.url = `/comments/${this._id}`;
  next();
});

module.exports = mongoose.model("Comment", commentSchema);