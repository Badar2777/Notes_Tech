const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { signToken, protect } = require('../middleware/auth');
const { generateOTP, sendOTPEmail } = require('../services/emailService');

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

    const otp = generateOTP();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 min

    const user = await User.create({
      name,
      email,
      registrationNumber,
      password,
      status: 'unverified',
      otp: { code: otp, expiresAt: otpExpiresAt },
    });

    await sendOTPEmail(email, name, otp);

    res.status(201).json({
      message: 'Account created. Please check your email for the OTP.',
      userId: user._id,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// POST /api/auth/verify-otp
router.post('/verify-otp', async (req, res) => {
  try {
    const { userId, otp } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    if (user.status !== 'unverified')
      return res.status(400).json({ message: 'Account already verified.' });

    if (!user.otp?.code || user.otp.code !== otp)
      return res.status(400).json({ message: 'Invalid OTP.' });

    if (new Date() > new Date(user.otp.expiresAt))
      return res.status(400).json({ message: 'OTP has expired. Please sign up again.' });

    user.status = 'pending';
    user.otp = undefined;
    await user.save();

    res.json({
      message:
        'Email verified! Your account is now pending admin approval. We will notify you once approved.',
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// POST /api/auth/resend-otp
router.post('/resend-otp', async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    if (user.status !== 'unverified')
      return res.status(400).json({ message: 'Account already verified.' });

    const otp = generateOTP();
    user.otp = { code: otp, expiresAt: new Date(Date.now() + 10 * 60 * 1000) };
    await user.save();
    await sendOTPEmail(user.email, user.name, otp);
    res.json({ message: 'New OTP sent to your email.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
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

    if (user.status === 'unverified')
      return res.status(403).json({ message: 'Please verify your email first.', userId: user._id });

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
