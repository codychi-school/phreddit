/* server/init.js
** You must write a script that will create documents in your database according
** to the datamodel you have defined for the application.  Remember that you 
** must at least initialize an admin user account whose credentials are derived
** from command-line arguments passed to this script. But, you should also add
** some communities, posts, comments, and link-flairs to fill your application
** some initial content.  You can use the initializeDB.js script from PA03 as 
** inspiration, but you cannot just copy and paste it--you script has to do more
** to handle the addition of users to the data model.
*/
const mongoose = require('mongoose');
const UserModel = require('./models/users');
const CommunityModel = require('./models/communities');
const PostModel = require('./models/posts');
const CommentModel = require('./models/comments');
const LinkFlairModel = require('./models/linkflairs');
const bcrypt = require('bcrypt');

let userArgs = process.argv.slice(2);

if (!userArgs[0].startsWith('mongodb')||userArgs.length < 3) {
    console.log('ERROR: <mongodb url> <admin user> <admin pass>');
    return
}

let mongoDB = userArgs[0];
const adminUsername = userArgs[1];
const adminPassword = userArgs[2];
mongoose.connect(mongoDB);
let db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));

function createUser(userObj) {
    let newUser = new UserModel({
    firstName: userObj.firstName,
    lastName: userObj.lastName,
    displayName: userObj.displayName,
    email: userObj.email,
    password: userObj.password,
    communities: userObj.communities,
    voted: userObj.voted,
    communitiesCreated:userObj.communitiesCreated,
    posts:userObj.posts,
    comments:userObj.comments,
    admin: userObj.admin
    });
    return newUser.save();
}

function createLinkFlair(linkFlairObj) {
    let newLinkFlairDoc = new LinkFlairModel({
        content: linkFlairObj.content,
    });
    return newLinkFlairDoc.save();
}

function createComment(commentObj) {
    let newCommentDoc = new CommentModel({
        parentModel: commentObj.parentModel,
        parent: commentObj.parent,
        content: commentObj.content,
        commentedBy: commentObj.commentedBy,
        commentedDate: commentObj.commentedDate,
        commentIDs: commentObj.commentIDs,
        reputation: commentObj.reputation
    });
    return newCommentDoc.save();
}

function createPost(postObj) {
    let newPostDoc = new PostModel({
        community: postObj.community,
        title: postObj.title,
        content: postObj.content,
        postedBy: postObj.postedBy,
        postedDate: postObj.postedDate,
        views: postObj.views,
        linkFlairID: postObj.linkFlairID,
        commentIDs: postObj.commentIDs,
        reputation: postObj.reputation
    });
    return newPostDoc.save();
}

function createCommunity(communityObj) {
    let newCommunityDoc = new CommunityModel({
        name: communityObj.name,
        description: communityObj.description,
        postIDs: communityObj.postIDs,
        startDate: communityObj.startDate,
        members: communityObj.members,
    });
    return newCommunityDoc.save();
}

async function initializeDB() {
    await UserModel.deleteMany({});
    await CommunityModel.deleteMany({});
    await PostModel.deleteMany({});
    await CommentModel.deleteMany({});
    await LinkFlairModel.deleteMany({});

    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    const adminEmail = adminUsername.includes('@') ? adminUsername : `${adminUsername}@phreddit.com`;
    const adminDisplayName = adminUsername.includes('@') ? adminUsername.split('@')[0] : adminUsername;
    await createUser({
        firstName: 'Admin',
        lastName: 'User',
        displayName: adminDisplayName,
        email: adminEmail,
        communities: [],
        posts: [],
        comments: [],
        voted: [],
        communitiesCreated: [],
        password: hashedPassword,
        admin: true
    });

    const standardPassword = await bcrypt.hash('PhredditUser2026!', 10);
    const sampleUsers = [
        { firstName: 'Rollo', lastName: 'Wilkins', displayName: 'rollo', email: 'rollo@phreddit.com' },
        { firstName: 'Shemp', lastName: 'Howard', displayName: 'shemp', email: 'shemp@phreddit.com' },
        { firstName: 'Cat', lastName: 'Lady', displayName: 'catlady13', email: 'catlady13@phreddit.com' },
        { firstName: 'Astyanax', lastName: 'Jones', displayName: 'astyanax', email: 'astyanax@phreddit.com' },
        { firstName: 'Truck', lastName: 'Nutz', displayName: 'trucknutz69', email: 'trucknutz69@phreddit.com' },
        { firstName: 'Marcus', lastName: 'Aurelius', displayName: 'MarcoArelius', email: 'marcoarelius@phreddit.com' },
        { firstName: 'Out', lastName: 'Truth', displayName: 'outtheretruth47', email: 'outtheretruth47@phreddit.com' },
        { firstName: 'Big', lastName: 'Feet', displayName: 'bigfeet', email: 'bigfeet@phreddit.com' }
    ];

    for (const userInfo of sampleUsers) {
        await createUser({
            ...userInfo,
            password: standardPassword,
            communities: [],
            voted: [],
            communitiesCreated: [],
            posts: [],
            comments: [],
            admin: false
        });
    }
    // link flair objects
    const linkFlair1 = { // link flair 1
        content: 'The jerkstore called...'
    };
    const linkFlair2 = { //link flair 2
        content: 'Literal Saint'
    };
    const linkFlair3 = { //link flair 3
        content: 'They walk among us'
    };
    const linkFlair4 = { //link flair 4
        content: 'Worse than Hitler'
    };
    let linkFlairRef1 = await createLinkFlair(linkFlair1);
    let linkFlairRef2 = await createLinkFlair(linkFlair2);
    let linkFlairRef3 = await createLinkFlair(linkFlair3);
    let linkFlairRef4 = await createLinkFlair(linkFlair4);
    // community objects
    const community1 = {// community object 1
        name: 'Am I the Jerk?',
        description: 'A practical application of the principles of justice.',
        postIDs: [],
        startDate: new Date('August 10, 2014 04:18:00'),
        members: ['rollo', 'shemp', 'catlady13', 'astyanax', 'trucknutz69']
    };
    const community2 = { // community object 2
        name: 'The History Channel',
        description: 'A fantastical reimagining of our past and present.',
        postIDs: [],
        startDate: new Date('May 4, 2017 08:32:00'),
        members: ['MarcoArelius', 'astyanax', 'outtheretruth47', 'bigfeet']
    };
    let communityRef1 = await createCommunity(community1);
    let communityRef2 = await createCommunity(community2);

    // post objects
    const post1 = { // post 1
        community: communityRef1._id,
        title: 'AITJ: I parked my cybertruck in the handicapped spot to protect it from bitter, jealous losers.',
        content: 'Recently I went to the store in my brand new Tesla cybertruck. I know there are lots of haters out there, so I wanted to make sure my truck was protected. So I parked it so it overlapped with two of those extra-wide handicapped spots.  When I came out of the store with my beef jerky some Karen in a wheelchair was screaming at me.  So tell me prhreddit, was I the jerk?',
        linkFlairID: linkFlairRef1,
        postedBy: 'trucknutz69',
        postedDate: new Date('August 23, 2024 01:19:00'),
        directCommentIDs: [],
        commentIDs: [],
        views: 14,
    };
    const post2 = { // post 2
        community: communityRef2._id,
        title: "Remember when this was a HISTORY channel?",
        content: 'Does anyone else remember when they used to show actual historical content on this channel and not just an endless stream of alien encounters, conspiracy theories, and cryptozoology? I do.\n\nBut, I am pretty sure I was abducted last night just as described in that show from last week, "Finding the Alien Within".  Just thought I\'d let you all know.',
        linkFlairID: linkFlairRef3,
        postedBy: 'MarcoArelius',
        postedDate: new Date('September 9, 2024 14:24:00'),
        directCommentIDs: [],
        commentIDs: [],
        views: 1023,
    };
    let postRef1 = await createPost(post1);
    let postRef2 = await createPost(post2);

    // comment objects
    const comment1 = await createComment({
        parentModel: 'Post',
        parent: postRef1._id,
        content: 'There is no higher calling than the protection of Tesla products.  God bless you sir and God bless Elon Musk. Oh, NTJ.',
        commentedBy: 'shemp',
        commentedDate: new Date('August 23, 2024 08:22:00'),
        commentIDs: [],
    });
    const comment2 = await createComment({
        parentModel: 'Post',
        parent: postRef1._id,
        content: 'Obvious rage bait, but if not, then you are absolutely the jerk in this situation. Please delete your Tron vehicle and leave us in peace.  YTJ.',
        commentedBy: 'astyanax',
        commentedDate: new Date('August 23, 2024 10:57:00'),
        commentIDs: [],
    });
    const comment3 = await createComment({
        parentModel: 'Comment',
        parent: comment1._id,
        content: 'My brother in Christ, are you ok? Also, YTJ.',
        commentedBy: 'rollo',
        commentedDate: new Date('August 23, 2024 09:31:00'),
        commentIDs: [],
    });
    comment1.commentIDs.push(comment3._id);
    await comment1.save();

    const comment4 = await createComment({
        parentModel: 'Post',
        parent: postRef2._id,
        content: 'The truth is out there.',
        commentedBy: 'astyanax',
        commentedDate: new Date('September 10, 2024 06:41:00'),
        commentIDs: [],
    });
    const comment5 = await createComment({
        parentModel: 'Post',
        parent: postRef2._id,
        content: 'The same thing happened to me. I guess this channel does still show real history.',
        commentedBy: 'bigfeet',
        commentedDate: new Date('September 9, 2024 17:03:00'),
        commentIDs: [],
    });
    const comment6 = await createComment({
        parentModel: 'Comment',
        parent: comment4._id,
        content: 'I want to believe.',
        commentedBy: 'outtheretruth47',
        commentedDate: new Date('September 10, 2024 07:18:00'),
        commentIDs: [],
    });
    const comment7 = await createComment({
        parentModel: 'Comment',
        parent: comment6._id,
        content: 'Generic poster slogan #42',
        commentedBy: 'bigfeet',
        commentedDate: new Date('September 10, 2024 09:43:00'),
        commentIDs: [],
    });
    comment4.commentIDs.push(comment6._id);
    await comment4.save();
    comment6.commentIDs.push(comment7._id);
    await comment6.save();

    postRef1.directCommentIDs = [comment1._id, comment2._id];
    postRef2.directCommentIDs = [comment4._id, comment5._id];
    postRef1.commentIDs = [comment1._id, comment2._id, comment3._id];
    postRef2.commentIDs = [comment4._id, comment5._id, comment6._id, comment7._id];
    await postRef1.save();
    await postRef2.save();
    
    communityRef1.postIDs = [postRef1._id];
    communityRef2.postIDs = [postRef2._id];
    await communityRef1.save();
    await communityRef2.save();

    await UserModel.findOneAndUpdate({ displayName: 'trucknutz69' }, {
        $push: {
            communities: communityRef1._id,
            posts: postRef1._id,
            comments: [comment1._id, comment2._id]
        }
    });
    await UserModel.findOneAndUpdate({ displayName: 'MarcoArelius' }, {
        $push: {
            communities: communityRef2._id,
            posts: postRef2._id,
            comments: [comment4._id]
        }
    });
    await UserModel.findOneAndUpdate({ displayName: 'shemp' }, {
        $push: { communities: communityRef1._id, comments: [comment1._id] }
    });
    await UserModel.findOneAndUpdate({ displayName: 'astyanax' }, {
        $push: { communities: [communityRef1._id, communityRef2._id], comments: [comment2._id, comment4._id] }
    });
    await UserModel.findOneAndUpdate({ displayName: 'rollo' }, {
        $push: { communities: communityRef1._id, comments: [comment3._id] }
    });
    await UserModel.findOneAndUpdate({ displayName: 'catlady13' }, {
        $push: { communities: communityRef1._id }
    });
    await UserModel.findOneAndUpdate({ displayName: 'outtheretruth47' }, {
        $push: { communities: communityRef2._id, comments: [comment6._id] }
    });
    await UserModel.findOneAndUpdate({ displayName: 'bigfeet' }, {
        $push: { communities: communityRef2._id, comments: [comment5._id, comment7._id] }
    });

    if (db) {
        db.close();
    }
    console.log("done");
}

initializeDB()
    .catch((err) => {
        console.log('ERROR: ' + err);
        console.trace();
        if (db) {
            db.close();
        }
    });

console.log('processing...');