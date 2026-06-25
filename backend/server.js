const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// 1. Pehle 'app' banayenge
const app = express(); 

// 2. Uske baad Middleware lagayenge
app.use(express.json());
app.use(cors());

// 3. Database se connect karenge
mongoose.connect("mongodb+srv://sarjeelkhan02_db_user:sarjeelpathan01@cluster0.afig7kv.mongodb.net/miniSocialApp?appName=Cluster0")
    .then(() => console.log("MongoDB se connection SUCCESSFUL ho gaya!"))
    .catch((err) => console.log("MongoDB connection FAIL:", err));

// 4. Ab Routes ko add karenge (Yeh line sahi jagah par aa gayi hai)
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

// Posts ke routes ko connect karna
const postRoutes = require('./routes/posts');
app.use('/api/posts', postRoutes);

// Users ke routes ko connect karna
const userRoutes = require('./routes/users');
app.use('/api/users', userRoutes);

// 5. Test Route
app.get('/', (req, res) => {
    res.send("Social Media API chal rahi hai...");
});

// 6. Sabse aakhir mein Server ko start karenge
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server port ${PORT} par daud raha hai!`));