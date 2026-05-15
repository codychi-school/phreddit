const validEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const sanitizeUser = (user) => {
  if (!user) return null;
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.password;
  return obj;
};

const sanitizeUsers = (users) => {
  return users.map((user) => sanitizeUser(user));
};

function commentContainsTerm(commentID, terms, comments) {
  const comment = comments[commentID.toString()];
  if (!comment) return false;
  const text = comment.content.toLowerCase();
  return terms.some(term => new RegExp(`\\b${term}\\b`, "i").test(text) ||
    comment.commentIDs.some(replyID => commentContainsTerm(replyID, [term], comments))
  );
}

function postMatchesSearch(post, terms, comments) {
  const text = (post.title + " " + post.content).toLowerCase();
  return terms.some(term => {
    const regex = new RegExp(`\\b${term}\\b`, "i");
    return regex.test(text) || post.commentIDs.some(cid => commentContainsTerm(cid, [term], comments));
  });
}

module.exports = {
  validEmail,
  sanitizeUser,
  sanitizeUsers,
  commentContainsTerm,
  postMatchesSearch
};
