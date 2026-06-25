const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Model import kiya

// 1. REGISTER ROUTE (Naya User banana)
router.post('/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Check karo ki email pehle se toh nahi hai
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: "Email pehle se registered hai." });

        // Password ko encrypt karna
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Naya user database mein save karna
        const newUser = new User({ username, email, password: hashedPassword });
        await newUser.save();

        res.status(201).json({ message: "User successfully register ho gaya!" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. LOGIN ROUTE (Login karke token dena)
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check karo user exist karta hai ya nahi
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: "User nahi mila." });

        // Password match karo
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Galat password." });

        // JWT Token banana (User ko recognize karne ke liye)
       const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || "mera_super_secret_key_123", { expiresIn: '1d' });

        res.status(200).json({ token, user: { id: user._id, username: user.username, email: user.email } });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;