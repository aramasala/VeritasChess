const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'your_fallback_secret_key';

let users = [];
let userIdCounter = 1;

router.post('/register', async (req, res) => {
  try {
    const { username, email, password, preferredLanguage = 'hy' } = req.body;
    const existingUser = users.find(u => u.email === email || u.username === username);
    if (existingUser) {
      return res.status(400).json({ message: 'USER_EXISTS', details: 'Username or email already exists' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      id: userIdCounter++,
      username,
      email,
      password: hashedPassword,
      preferredLanguage,
      createdAt: new Date()
    };
    users.push(newUser);
    const token = jwt.sign(
      { userId: newUser.id, username: newUser.username },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    res.status(201).json({
      message: 'USER_CREATED',
      token,
      user: { id: newUser.id, username: newUser.username, email: newUser.email, preferredLanguage: newUser.preferredLanguage }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'SERVER_ERROR', details: 'Internal server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = users.find(u => u.email === username || u.username === username);
    if (!user) {
      return res.status(401).json({ message: 'INVALID_CREDENTIALS', details: 'Invalid username or password' });
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'INVALID_CREDENTIALS', details: 'Invalid username or password' });
    }
    const token = jwt.sign(
      { userId: user.id, username: user.username },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    res.json({
      message: 'LOGIN_SUCCESS',
      token,
      user: { id: user.id, username: user.username, email: user.email, preferredLanguage: user.preferredLanguage }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'SERVER_ERROR', details: 'Internal server error' });
  }
});

router.get('/verify', (req, res) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ valid: false, message: 'Token required' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    res.json({ valid: true, user: decoded });
  } catch (error) {
    res.status(403).json({ valid: false, message: 'Invalid token' });
  }
});

function getUsers() { return users; }
function getUserIdByUsername(username) {
  const u = users.find(x => x.username === username);
  return u ? u.id : null;
}

module.exports = { router, getUsers, getUserIdByUsername };
