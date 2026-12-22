const jwt = require("jsonwebtoken");
const User = require("./model");

function session(user) {
  const token = jwt.sign({id:String(user._id)}, process.env.JWT_SECRET, {expiresIn:"2h",algorithm:"HS256"});
  return {token, user: profile(user)};
}

function profile({_id,name,skillsOffered=[],skillsWanted=[],discoverable=false}) {
  return {_id,name,skillsOffered,skillsWanted,discoverable};
}

async function authenticate(req,res,next) {
  const token = /^Bearer (\S+)$/.exec(req.get("Authorization") || "")?.[1];
  let id;
  try {
    const claims = jwt.verify(token,process.env.JWT_SECRET,{algorithms:["HS256"],maxAge:"2h"});
    if (!claims.exp || !/^[a-f\d]{24}$/i.test(claims.id)) throw new Error();
    id = claims.id;
  } catch {
    return res.status(401).json({error:"Please sign in again."});
  }
  req.user = await User.findById(id).select("-password -email");
  if (!req.user) return res.status(401).json({error:"Please sign in again."});
  next();
}
module.exports = {session,profile,authenticate};
