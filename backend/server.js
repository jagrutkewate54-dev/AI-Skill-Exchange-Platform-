const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const app = express();

app.disable("x-powered-by");
app.use((req, res, next) => {
  res.set("Content-Security-Policy", "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
  res.set("X-Content-Type-Options", "nosniff");
  if (req.path.startsWith("/api/")) res.set("Cache-Control", "no-store");
  next();
});
app.use(express.static(path.join(__dirname, "../frontend")));
app.use(express.json({limit:"12kb"}));
app.use("/api/auth", require("./Authenticationroutes"));
app.use("/api/skills", require("./Skillroutes"));
app.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({error:"That email is already registered. Try signing in."});
  if (err.status === 400 || err.status === 413) return res.status(err.status).json({error:"Check the request format and size."});
  res.status(500).json({error:"Could not complete the request. Please try again."});
});

if (require.main === module) {
  if (!process.env.MONGO_URI || (process.env.JWT_SECRET || "").trim().length < 32) {
    throw new Error("Set MONGO_URI and a random JWT_SECRET of at least 32 characters in backend/.env.");
  }
  require("./Database")().then(() => {
    const port = Number(process.env.PORT || 5000);
    app.listen(port, "127.0.0.1", () => console.log("Skill Exchange at http://127.0.0.1:" + port));
  });
}
module.exports = app;
