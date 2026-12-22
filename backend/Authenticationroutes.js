const router = require("express").Router();
const bcrypt = require("bcryptjs");
const User = require("./model");
const {session,authenticate,profile} = require("./session");

function credentials(req,res,next) {
  const {email,password} = req.body || {};
  if (typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof password !== "string" || !password || Buffer.byteLength(password) > 72) {
    return res.status(400).json({error:"Enter a valid email and a password up to 72 bytes."});
  }
  req.email = email.trim().toLowerCase();
  next();
}

router.post("/register",credentials,async (req,res) => {
  const {name,password} = req.body;
  if (typeof name !== "string" || !name.trim() || name.length > 60 || password.length < 8)
    return res.status(400).json({error:"Enter your name and at least 8 password characters."});
  const user = await User.create({name:name.trim(),email:req.email,password:await bcrypt.hash(password,10)});
  res.status(201).json(session(user));
});

router.post("/login",credentials,async (req,res) => {
  const user = await User.findOne({email:req.email});
  if (!user || !(await bcrypt.compare(req.body.password,user.password)))
    return res.status(401).json({error:"Incorrect email or password."});
  res.json(session(user));
});
router.get("/me",authenticate,(req,res)=>res.json(profile(req.user)));
module.exports = router;
