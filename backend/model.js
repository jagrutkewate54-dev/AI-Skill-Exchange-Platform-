const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  skillsOffered: [String],
  skillsWanted: [String],
  discoverable: { type: Boolean, default: false },
});

module.exports = mongoose.model("User", UserSchema);
