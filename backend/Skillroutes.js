const router = require("express").Router();
const User = require("./model");
const {authenticate,profile} = require("./session");
const rankMatches = require("../frontend/matching");
router.use(authenticate);

function clean(list) {
  if (!Array.isArray(list) || list.length > 12) return null;
  const skills = new Map();
  for (const item of list) {
    if (typeof item !== "string" || !item.trim() || item.length > 40) return null;
    skills.set(item.trim().toLowerCase(),item.trim());
  }
  return [...skills.values()];
}

router.post("/add-skills/:id",async (req,res) => {
  if (req.params.id !== String(req.user._id)) return res.status(403).json({error:"You can only edit your own profile."});
  const {skillsOffered,skillsWanted,discoverable} = req.body || {};
  const update = {skillsOffered:clean(skillsOffered),skillsWanted:clean(skillsWanted)};
  if (!update.skillsOffered || !update.skillsWanted || (discoverable !== undefined && typeof discoverable !== "boolean"))
    return res.status(400).json({error:"Use up to 12 skills per list, 1–40 characters each."});
  if (discoverable !== undefined) update.discoverable = discoverable;
  const user = await User.findByIdAndUpdate(req.user._id,update,{new:true}).select("-password -email");
  res.json(profile(user));
});

router.get("/matches",async (req,res) => {
  if (!req.user.discoverable) return res.json([]);
  const peers = await User.find({discoverable:true,_id:{$ne:req.user._id}})
    .select("name skillsOffered skillsWanted discoverable").lean();
  res.json(rankMatches(req.user,peers));
});
module.exports = router;
