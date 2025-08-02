// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const User=require('./models/signup');
const profileSchema=require('./models/profile');
const app = express();
const PORT =  5000;

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose
  .connect("mongodb+srv://annadevesh123:annadev@sudokucluster.wreb81a.mongodb.net/")
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
  });

app.post('/api/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'Email already exists.' });
    }
    const newUser = new User({ name, email, password });
    await newUser.save();

    const newPlayer = new profileSchema({
      email,
      stats: { easy: 0, medium: 0, hard: 0 }
    });
    await newPlayer.save();

    res.status(201).json({ message: 'User created successfully', user: newUser });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Server error' });
  }
 });

const jwt = require('jsonwebtoken');
const JWT_SECRET = 'Anna'; 

app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    const existingUser = await User.findOne({ email });

    if (existingUser) {
        if (existingUser.password === password) {
            // Generate token
            const token = jwt.sign(
                { id: existingUser._id, email: existingUser.email },
                JWT_SECRET,
                { expiresIn: '1h' } 
            );
            res.status(200).json({ 
                message: "User Logged in",
                token1:token
            });
        } else {
            res.status(400).json({ message: "Invalid Password" });
        }
    } else {
        res.status(404).json({ message: "User Not Found" });
    }
});

// POST /api/update-score
app.post('/api/update-score', async (req, res) => {
  const { key, difficulty } = req.body;

  if (!key || !difficulty) {
    return res.status(400).json({ message: 'Missing key or difficulty' });
  }

  try {
    let update = {};

    if (difficulty === 'easy') {
      update = { $inc: { 'stats.easy': 1 } };
    } else if (difficulty === 'medium') {
      update = { $inc: { 'stats.medium': 1 } };
    } else if (difficulty === 'hard') {
      update = { $inc: { 'stats.hard': 1 } };
    } else {
      return res.status(400).json({ message: 'Invalid difficulty' });
    }

    await profileSchema.updateOne({ email: key }, update);

    res.status(200).json({ message: 'Score updated successfully' });
  } catch (error) {
    console.error('Update score error:', error);
    res.status(500).json({ message: 'Failed to update score' });
  }
});

app.post('/api/id',async(req,res)=>{
  const {email}=req.body;
  const existingUser = await profileSchema.findOne({email });

  res.json(existingUser);
})

app.post('/api/name',async(req,res)=>{
  const {email}=req.body;
  const existingUser = await User.findOne({email });
  res.json(existingUser);
})