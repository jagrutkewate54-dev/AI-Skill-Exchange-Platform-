const express = require("express");
const User = require("./model");

const router = express.Router();

// Add skills
router.post("/add-skills/:id", async (req, res) => {
  const { skillsOffered, skillsWanted } = req.body;

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { skillsOffered, skillsWanted },
    { new: true }
  );

  res.json(user);
});

module.exports = router;
