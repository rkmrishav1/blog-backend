const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

// MongoDB Connection with better error handling
mongoose.connect(process.env.MONGO_URI, {
  serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
  socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
})
  .then(() => {
    console.log("✅ MongoDB Connected Successfully!");
    console.log("Database:", mongoose.connection.name);
  })
  .catch(err => {
    console.error("❌ MongoDB Connection Failed:");
    console.error("Error:", err.message);
    console.error("Please check:");
    console.error("1. MongoDB Atlas IP whitelist");
    console.error("2. Database user credentials");
    console.error("3. Network connectivity");
    process.exit(1);
  });

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/posts", require("./routes/postRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));

app.listen(process.env.PORT, () => {
  console.log(`Server running on ${process.env.PORT}`);
});