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

test('POST /posts adds a new post under community', async () =>{
    const testUser = await User.create({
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
    const testCommunity = await Community.create({
        name: "testComm",
        description: "testing",
        postIDs:[],
        members:[testUser._id]
    });
    const testCommunity2 = await Community.create({
        name: "testComm2",
        description: "testing2",
        postIDs:[],
        members:[testUser._id]
    });
    const testPost = {
        community: testCommunity._id,
        title: "To be added",
        content: "add",
        postedBy: testUser.displayName,
        directCommentIDs: [],
        commmentIDs: []
    }
    const token = jwt.sign(sanitizeUser(testUser), process.env.JWT_SECRET);
    const res = await request(app).post("/posts").set('Cookie', `token=${token}`).send(testPost);
    assert.equal(res.statusCode, 200);
    const correctCommunity = await Community.findById(testCommunity._id);
    assert.equal(correctCommunity.postIDs.length, 1);
})