const express = require('express');
const bcrypt = require('bcryptjs')
  const jwt = require('jsonwebtoken')
 const router = express.Router()
  const User = require('../models/User')

router.post('/signup', async (req, res) => {
  const { username, email, password, role } = req.body;

    const hashed = await bcrypt.hash(password, 10)
  const user = new User({ username, email, password: hashed, role })
    await user.save();

  res.json({ message: 'User registered' })
})
    router.post('/login', async (req, res) => {
     const { email, password } = req.body;
  const user = await User.findOne({ email });

      if (!user || !(await bcrypt.compare(password, user.password)))
    return res.status(400).json({ message: 'Invalid credentials' });
    const payload = { id: user._id, role: user.role };
  const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.ACCESS_EXPIRES_IN });
    const refreshToken = jwt.sign(payload, process.env.REFRESH_SECRET, { expiresIn: process.env.REFRESH_EXPIRES_IN });

    res.json({ accessToken, refreshToken });
})
       router.post('/refresh', (req, res) => {
     const { refreshToken } = req.body;
  if (!refreshToken) return res.status(401).json({ message: 'Missing refresh token' })
  try {
      const user = jwt.verify(refreshToken, process.env.REFRESH_SECRET)
    const accessToken = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.ACCESS_EXPIRES_IN })
       res.json({ accessToken });
      } catch {
       res.status(403).json({ message: 'Invalid refresh token' })
  }
})
module.exports = router