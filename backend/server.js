require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./Database");
const authRoutes = require("./Authenticationroutes");
const skillRoutes = require("./Skillroutes");

const app = express();

connectDB();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/skills", skillRoutes);

app.get("/", (req, res) => {
  res.send("Skill Exchange API Running");
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});


