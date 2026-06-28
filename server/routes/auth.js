const express = require('express');
const bcrypt = require('bcryptjs');
const { withDb, queryDb, nextId } = require('../db');

const router = express.Router();

router.post('/register', (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Username, email, and password are required' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  const existing = queryDb((data) =>
    data.users.find((u) => u.username === username || u.email === email)
  );

  if (existing) {
    return res.status(409).json({ error: 'Username or email already exists' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);

  const user = withDb((data) => {
    const newUser = {
      id: nextId(data, 'users'),
      username,
      email,
      password_hash: passwordHash,
      created_at: new Date().toISOString()
    };
    data.users.push(newUser);
    return { id: newUser.id, username: newUser.username, email: newUser.email };
  });

  req.session.userId = user.id;
  res.status(201).json({ user });
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  const user = queryDb((data) => data.users.find((u) => u.username === username));

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }

  req.session.userId = user.id;

  res.json({
    user: { id: user.id, username: user.username, email: user.email }
  });
});

router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Could not log out' });
    }
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out successfully' });
  });
});

router.get('/me', (req, res) => {
  if (!req.session.userId) {
    return res.json({ user: null });
  }

  const user = queryDb((data) =>
    data.users.find((u) => u.id === req.session.userId)
  );

  if (!user) {
    req.session.destroy();
    return res.json({ user: null });
  }

  res.json({ user: { id: user.id, username: user.username, email: user.email } });
});

module.exports = router;
