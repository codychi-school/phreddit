// LinkFlair Document Schema
const mongoose = require("mongoose");

const linkFlairSchema = new mongoose.Schema({
  content: {
    type: String,
    required: true,
    maxlength: [30, "Link Flair must be less than 30 characters"]
  },
  url: String
});

linkFlairSchema.pre("save", async function () {
  this.url = `/linkFlairs/${this._id}`;
});
module.exports = mongoose.model("LinkFlair", linkFlairSchema);