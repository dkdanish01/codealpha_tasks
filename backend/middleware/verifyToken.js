const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    // Check karo ki request ke header mein token hai ya nahi
    const token = req.header('auth-token');
    if (!token) return res.status(401).json({ message: "Access Denied. Login zaroori hai." });

    try {
        // Token ko verify karo apni secret key se
        const verified = jwt.verify(token, process.env.JWT_SECRET || "mera_super_secret_key_123");
        req.user = verified; // Verified user ka data aage bhej do
        next(); // Sab theek hai, aage badhne do
    } catch (err) {
        res.status(400).json({ message: "Invalid Token" });
    }
};

module.exports = verifyToken;