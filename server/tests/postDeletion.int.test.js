process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/phreddit_test";
process.env.JWT_SECRET = "aief_super_secret_key_!fh4($_N0"
const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const User = require('../models/users');
const Community = require('../models/communities');
const Post = require('../models/posts');
const Comment = require('../models/comments');
const {sanitizeUser} = require('../helpers')
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const app = require('../server');

test.before(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await User.deleteMany({});
  await Community.deleteMany({});
  await Post.deleteMany({});
  await Comment.deleteMany({});
});

test.after(async () => {
  await mongoose.connection.close();
});

test('DELETE /post deletes post and comments', async () => {
    let testUser = await User.create({
        firstName: "test",
        lastName: "testes",
        displayName: "testtestes",
        email: "testtestes@gmail.com",
        password: "therealt3#",
        communities: [],
        voted: [],
        communitiesCreated:[],
        posts:[],
        comments:[]
    });

    let testCommunity = await Community.create({
        name: "testComm",
        description: "testing",
        postIDs:[],
        members:[testUser._id]
    })

    let testPost = await Post.create({
        community: testCommunity._id,
        title: "To be deleted",
        content: "delete",
        postedBy: testUser.displayName,
        directCommentIDs: [],
        commmentIDs: []
    })

    let testComment1 = await Comment.create({
        parentModel: "Post",
        parent: testPost._id,
        content: "hoho",
        commentIDs: [],
        commentedBy: testUser.displayName
    })

    let testComment2 = await Comment.create({
        parentModel: "Comment",
        parent: testComment1._id,
        content: "hihi",
        commentIDs: [],
        commentedBy: testUser.displayName
    })

    testUser = await User.findByIdAndUpdate(
        testUser._id,
        {$push: {
            communities: testCommunity._id, 
            communitiesCreated: testCommunity._id,
            posts: testPost._id,
            comments: {$each:[testComment1._id, testComment2._id]}
        }},
        {returnDocument: "after"}
    );

    testCommunity = await Community.findByIdAndUpdate(
        testCommunity._id,
        {$push: {
            postIDs: testPost._id
        }},
        {returnDocument: "after"}
    );

    testPost = await Post.findByIdAndUpdate(
        testPost._id,
        {$push: {
            commentIDs: {$each: [testComment1._id, testComment2._id]},
            directCommentIDs: testComment1._id,
        }},
        {returnDocument: "after"}
    );

    testComment1 = await Comment.findByIdAndUpdate(
        testComment1._id,
        {$push: {
            commentIDs: testComment2._id
        }},
        {returnDocument: "after"}
    );

    let postBefore = await Post.findById(testPost._id);
    assert.ok(postBefore);
    assert.equal(postBefore.commentIDs.length, 2);
    const token = jwt.sign(sanitizeUser(testUser), process.env.JWT_SECRET);
    const res = await request(app).delete("/post").set('Cookie', `token=${token}`).send(testPost.toObject());
    assert.equal(res.statusCode, 200);
    const postAfter = await Post.findById(testPost._id);
    
    assert.equal(postAfter, null);
    const comments = await Comment.find({parent:testPost._id});
    assert.equal(comments.length, 0);

})