const express = require('express');
const router = express.Router();
const HelpRequest = require('../models/HelpRequest');
const { protect } = require('../middleware/auth');

router.use(protect);

// GET /api/help  — get logged-in user's help requests
router.get('/', async (req, res) => {
  try {
    const requests = await HelpRequest.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ requests });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// POST /api/help  — submit a new help request
router.post('/', async (req, res) => {
  try {
    const { topic, description } = req.body;
    if (!topic?.trim() || !description?.trim())
      return res.status(400).json({ message: 'Topic and description are required.' });

    const request = await HelpRequest.create({
      user: req.user._id,
      topic: topic.trim(),
      description: description.trim(),
    });
    res.status(201).json({ message: 'Help request submitted.', request });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
