// Community Document Schema
const mongoose = require("mongoose");

const communitySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    maxlength: [100, "Community name must not be more than 100 characters"]
  },
  description: {
    type: String,
    required: true,
    maxlength: [500, "Community description must not be more than 500 characters"]
  },
  postIDs: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Post"
  }],
  startDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  members: {
    type: [String],
    validate: {
      validator: function (arr) {
        return arr && arr.length > 0;
      },
      message: "Community must have at least 1 member"
    }
  },
  memberCount: Number,
  url: String
});

communitySchema.pre("save", function (next) {
  this.memberCount = this.members.length;
  this.url = `/communities/${this._id}`;
  next();
});

module.exports = mongoose.model("Community", communitySchema);