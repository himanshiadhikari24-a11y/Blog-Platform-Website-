require('dotenv').config(); 

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());          // Allows your frontend webpage to talk to this backend
app.use(express.json());  // Allows your backend to read JSON data sent to it

// 2. Connect to MongoDB (Updated to use the fallback non-SRV connection format)
mongoose.connect("mongodb+srv://myUser:mySecretPassword123@cluster.mongodb.net/blog");

mongoose.connect(liveMongoURI)
  .then(() => console.log("Connected to MongoDB successfully! 🎉"))
  .catch(err => console.error("MongoDB connection error:", err));

// 3. Define Blog Schema & Model
const PostSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  comments: [String] // A simple array of strings to store comments
});

const Post = mongoose.model('Post', PostSchema);

// 4. API ROUTES

// Route A: Get all blog posts
app.get('/api/posts', async (req, res) => {
  try {
    const posts = await Post.find();
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: "Error fetching posts", error });
  }
});

// Route B: Create a new blog post
app.post('/api/posts', async (req, res) => {
  try {
    const newPost = new Post({
      title: req.body.title,
      content: req.body.content,
      comments: []
    });
    const savedPost = await newPost.save();
    res.status(201).json(savedPost);
  } catch (error) {
    res.status(400).json({ message: "Error creating post", error });
  }
});

// Route C: Add a comment to a specific post
app.post('/api/posts/:id/comments', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    
    post.comments.push(req.body.commentText);
    await post.save();
    
    res.status(200).json(post);
  } catch (error) {
    res.status(400).json({ message: "Error adding comment", error });
  }
});

// Start Server
const PORT = 5000;
app.listen(PORT, () => console.log(`Backend server running on http://localhost:${PORT} 🚀`));