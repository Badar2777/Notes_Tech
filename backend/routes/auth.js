const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { signToken, protect } = require('../middleware/auth');

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
  try {
    const { name, email, registrationNumber, password } = req.body;

    if (!name || !email || !registrationNumber || !password)
      return res.status(400).json({ message: 'All fields are required.' });

    const exists = await User.findOne({ $or: [{ email }, { registrationNumber }] });
    if (exists) {
      return res.status(409).json({
        message:
          exists.email === email
            ? 'Email already registered.'
            : 'Registration number already used.',
      });
    }

    await User.create({
      name,
      email,
      registrationNumber,
      password,
      status: 'pending',
    });

    res.status(201).json({
      message: 'Account created! Your account is now pending admin approval.',
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});



// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: 'Email and password are required.' });

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ message: 'Invalid email or password.' });



    if (user.status === 'pending')
      return res.status(403).json({ message: 'Your account is awaiting admin approval.' });

    if (user.status === 'suspended')
      return res.status(403).json({ message: 'Your account has been suspended.' });

    const token = signToken(user._id);
    res.json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        registrationNumber: user.registrationNumber,
        role: user.role,
        status: user.status,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
