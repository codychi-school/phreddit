const mongoose = require("mongoose");

const userSchema = mongoose.Schema ({
    firstName: {
        type: String,
        required: true
    },
    lastName: {
        type: String,
        required: true
    },
    displayName: {
        type: String,
        required: true,
        maxLength: [36, "Display name must not be more than 36 characters."]
    },
    password: {
        type: String,
        required: true,
        minLength: [8, "Password must be at least 8 characters."]
    },
    email: {
        type: String,
        required: true
    },
    communities: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Community"
    }],
    posts:[{
        post: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Post"
        },
        value: {
            type: Number,
            default: 0
        }
    }],
    admin: {
        type: Boolean,
        required: true,
        default: false
    },
    reputation: {
        type: Number,
        required: true,
        default: function() {
            return this.admin?1000:100;
        }
    }
});
module.exports = mongoose.model("User", userSchema);