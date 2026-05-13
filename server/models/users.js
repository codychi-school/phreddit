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
        unique: true
    },
    email: {
        type: String,
        required: true,
        unique:true,
        validate: {
            validator: function(v) {
                return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
            },
            message: "Invalid email format"
        }
    },
    password: {
        type: String,
        required: true,
        validator: function(v) {
        const password = v.toLowerCase();
        const first = this.firstName.toLowerCase();
        const last = this.lastName.toLowerCase();
        const display = this.displayName.toLowerCase();
        const emailName = this.email
            .substring(0, this.email.indexOf('@'))
            .toLowerCase();
        return !(
            password.includes(first) ||
            password.includes(last) ||
            password.includes(display) ||
            password.includes(emailName)
        );
    }
    },
    communities: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Community"
    }],
    voted:[{
        itemModel: {
            type: String,
            enum: ["Post", "Comment"]
        },
        item: {
            type: mongoose.Schema.Types.ObjectId,
            refPath: "itemModel"
        },
        value: {
            type: Number,
            default: 0
        }
    }],
    communitiesCreated:[{
        type: mongoose.Schema.Types.ObjectId,
        ref:"Communities"
    }],
    posts:[{
        type: mongoose.Schema.Types.ObjectId,
        ref:"Post"
    }],
    comments:[{
        type: mongoose.Schema.Types.ObjectId,
        ref:"Comment"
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
    },
    joined: {
        type: Date,
        required:true,
        default: Date.now()
    }
});
module.exports = mongoose.model("User", userSchema);