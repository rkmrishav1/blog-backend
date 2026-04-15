const router = require("express").Router();
const User = require("../models/User");
const Post = require("../models/Post");
const auth = require("../middleware/authMiddleware");

router.use(auth);

function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({ msg: "Forbidden" });
  }
  next();
}

router.get("/users", requireAdmin, async (req, res) => {
  const users = await User.find().select("name email role createdAt updatedAt");
  res.json(users);
});

router.get("/posts", requireAdmin, async (req, res) => {
  const posts = await Post.find().populate("author", "name");
  res.json(posts);
});

router.put("/users/:id/role", requireAdmin, async (req, res) => {
  const { role } = req.body;
  if (!["user", "admin"].includes(role)) {
    return res.status(400).json({ msg: "Invalid role" });
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true }
  ).select("name email role createdAt updatedAt");

  if (!user) return res.status(404).json({ msg: "User not found" });
  res.json(user);
});

router.delete("/users/:id", requireAdmin, async (req, res) => {
  if (req.user.id === req.params.id) {
    return res.status(400).json({ msg: "Admin cannot delete self" });
  }

  await User.findByIdAndDelete(req.params.id);
  res.json({ msg: "User deleted" });
});

router.put("/posts/:id", requireAdmin, async (req, res) => {
  const { title, content, status } = req.body;
  const updates = {};

  if (title !== undefined) updates.title = title;
  if (content !== undefined) updates.content = content;
  if (status !== undefined) updates.status = status;

  const post = await Post.findByIdAndUpdate(
    req.params.id,
    updates,
    { new: true }
  ).populate("author", "name");

  if (!post) return res.status(404).json({ msg: "Post not found" });
  res.json(post);
});

router.delete("/posts/:id", requireAdmin, async (req, res) => {
  await Post.findByIdAndDelete(req.params.id);
  res.json({ msg: "Post deleted" });
});

module.exports = router;
