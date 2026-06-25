const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const verifyToken = require('../middleware/verifyToken');

// 1. NAYA POST BANANA (Sirf logged-in user kar sakta hai)
router.post('/', verifyToken, async (req, res) => {
    try {
        const newPost = new Post({
            userId: req.user.id, // Yeh ID hamare verifyToken se aayi hai
            content: req.body.content
        });
        const savedPost = await newPost.save();
        res.status(200).json(savedPost);
    } catch (err) {
        res.status(500).json(err);
    }
});

// 2. SAARE POSTS DEKHNA (Feed - Koi bhi dekh sakta hai)
router.get('/', async (req, res) => {
    try {
        // createdAt: -1 ka matlab hai naye posts sabse upar dikhenge
        const posts = await Post.find().sort({ createdAt: -1 }); 
        res.status(200).json(posts);
    } catch (err) {
        res.status(500).json(err);
    }
});

// 3. POST PAR COMMENT KARNA
router.post('/:id/comment', verifyToken, async (req, res) => {
    try {
        // Pehle post ko dhoondo jispar comment karna hai
        const post = await Post.findById(req.params.id);
        
        const newComment = {
            userId: req.user.id,
            username: req.body.username, // Frontend se bhejenge
            content: req.body.content
        };
        
        post.comments.push(newComment); // Post mein comment add karo
        await post.save(); // Wapas database mein save karo
        
        res.status(200).json(post);
    } catch (err) {
        res.status(500).json(err);
    }
});

// 4. POST KO LIKE YA UNLIKE KARNA
router.put('/:id/like', verifyToken, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        
        // Check karo ki kya user ne post pehle se like kiya hai?
        if (!post.likes.includes(req.user.id)) {
            // Agar like nahi kiya hai, toh user ki ID likes array mein daal do
            await post.updateOne({ $push: { likes: req.user.id } });
            res.status(200).json({ message: "Aapne post like kar diya hai ❤️" });
        } else {
            // Agar pehle se like hai, toh ID wapas nikal lo (Unlike)
            await post.updateOne({ $pull: { likes: req.user.id } });
            res.status(200).json({ message: "Aapne post unlike kar diya hai 🤍" });
        }
    } catch (err) {
        res.status(500).json(err);
    }
});

module.exports = router;