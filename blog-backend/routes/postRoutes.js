const router = require("express").Router();
const Post = require("../models/Post");
const auth = require("../middleware/authMiddleware");

// Create Post
router.post("/", auth, async (req, res) => {
  const post = await Post.create({
    ...req.body,
    author: req.user.id
  });
  res.json(post);
});

// Get posts, optionally filtered by userId
router.get("/", async (req, res) => {
  const filter = {};
  if (req.query.userId) {
    filter.author = req.query.userId;
  }

  const posts = await Post.find(filter).populate("author", "name");
  res.json(posts);
});

// Update post (author or admin)
router.put("/:id", auth, async (req, res) => {
  const { title, content, status } = req.body;
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ msg: "Post not found" });

  if (req.user.role !== "admin" && post.author.toString() !== req.user.id) {
    return res.status(403).json({ msg: "Forbidden" });
  }

  if (title !== undefined) post.title = title;
  if (content !== undefined) post.content = content;
  if (status !== undefined) post.status = status;

  await post.save();
  await post.populate("author", "name");
  res.json(post);
});

// Delete post (author or admin)
router.delete("/:id", auth, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ msg: "Post not found" });

  if (req.user.role !== "admin" && post.author.toString() !== req.user.id) {
    return res.status(403).json({ msg: "Forbidden" });
  }

  await post.deleteOne();
  res.json({ msg: "Deleted" });
});

module.exports = router;