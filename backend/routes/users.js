const express = require('express');
const router = express.Router();
const Follow = require('../models/Follow');
const verifyToken = require('../middleware/verifyToken');

// USER KO FOLLOW YA UNFOLLOW KARNA
router.post('/:id/follow', verifyToken, async (req, res) => {
    // Koi khud ko follow nahi kar sakta
    if (req.user.id === req.params.id) {
        return res.status(403).json({ message: "Aap khud ko follow nahi kar sakte!" });
    }

    try {
        // Check karo ki kya yeh follow connection pehle se exist karta hai?
        const existingFollow = await Follow.findOne({
            followerId: req.user.id,
            followingId: req.params.id
        });

        if (!existingFollow) {
            // Agar connection nahi hai, toh naya Follow banao
            const newFollow = new Follow({
                followerId: req.user.id,
                followingId: req.params.id
            });
            await newFollow.save();
            res.status(200).json({ message: "Aapne user ko follow kar liya hai ✅" });
        } else {
            // Agar connection pehle se hai, toh usko delete kar do (Unfollow)
            await existingFollow.deleteOne();
            res.status(200).json({ message: "Aapne user ko unfollow kar diya hai ❌" });
        }
    } catch (err) {
        res.status(500).json(err);
    }
});

module.exports = router;