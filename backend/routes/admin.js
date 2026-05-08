const express = require('express');
const router = express.Router();
const User = require('../models/User');
const DownloadRequest = require('../models/DownloadRequest');
const HelpRequest = require('../models/HelpRequest');
const Note = require('../models/Note');
const { protect, adminOnly } = require('../middleware/auth');
const { sendApprovalEmail, sendHelpResponseEmail } = require('../services/emailService');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// All admin routes require auth + admin role
router.use(protect, adminOnly);

// ─── Multer setup ──────────────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}-${file.originalname}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf', '.docx', '.pptx', '.txt', '.md', '.zip'];
    const ext = path.extname(file.originalname).toLowerCase();
    allowed.includes(ext) ? cb(null, true) : cb(new Error('File type not allowed.'));
  },
});

// ─── User Management ───────────────────────────────────────────────────────

// GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({ role: 'user' }).sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// PATCH /api/admin/users/:id/status
router.patch('/users/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['approved', 'suspended', 'pending'];
    if (!validStatuses.includes(status))
      return res.status(400).json({ message: 'Invalid status.' });

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: 'User not found.' });

    // Notify user on approval
    if (status === 'approved') {
      await sendApprovalEmail(user.email, user.name).catch(console.error);
    }

    res.json({ message: `User status updated to ${status}.`, user });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── Notes / Files ─────────────────────────────────────────────────────────

// GET /api/admin/notes
router.get('/notes', async (req, res) => {
  try {
    const notes = await Note.find().sort({ createdAt: -1 });
    res.json({ notes });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// POST /api/admin/notes  (upload)
router.post('/notes', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'File is required.' });
    const { title, description, category, type } = req.body;
    if (!title || !description || !category || !type)
      return res.status(400).json({ message: 'All fields are required.' });

    const note = await Note.create({
      title,
      description,
      category,
      type,
      fileName: req.file.originalname,
      filePath: req.file.filename,
      fileSize: req.file.size,
      uploadedBy: req.user._id,
    });
    res.status(201).json({ message: 'Note uploaded.', note });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// DELETE /api/admin/notes/:id
router.delete('/notes/:id', async (req, res) => {
  try {
    const note = await Note.findByIdAndDelete(req.params.id);
    if (!note) return res.status(404).json({ message: 'Note not found.' });
    const filePath = path.join(__dirname, '../uploads', note.filePath);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    res.json({ message: 'Note deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── Download Requests ─────────────────────────────────────────────────────

// GET /api/admin/download-requests
router.get('/download-requests', async (req, res) => {
  try {
    const requests = await DownloadRequest.find()
      .populate('user', 'name email registrationNumber')
      .sort({ createdAt: -1 });
    res.json({ requests });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// PATCH /api/admin/download-requests/:id
router.patch('/download-requests/:id', async (req, res) => {
  try {
    const { status, adminNote } = req.body;
    if (!['approved', 'denied'].includes(status))
      return res.status(400).json({ message: 'Invalid status.' });

    const request = await DownloadRequest.findByIdAndUpdate(
      req.params.id,
      { status, adminNote: adminNote || '' },
      { new: true }
    );
    if (!request) return res.status(404).json({ message: 'Request not found.' });
    res.json({ message: `Download request ${status}.`, request });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── Help Requests ─────────────────────────────────────────────────────────

// GET /api/admin/help-requests
router.get('/help-requests', async (req, res) => {
  try {
    const requests = await HelpRequest.find()
      .populate('user', 'name email registrationNumber')
      .sort({ createdAt: -1 });
    res.json({ requests });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// PATCH /api/admin/help-requests/:id/respond
router.patch('/help-requests/:id/respond', async (req, res) => {
  try {
    const { adminResponse } = req.body;
    if (!adminResponse?.trim())
      return res.status(400).json({ message: 'Response cannot be empty.' });

    const helpReq = await HelpRequest.findByIdAndUpdate(
      req.params.id,
      { adminResponse, status: 'answered', respondedAt: new Date() },
      { new: true }
    ).populate('user', 'name email');

    if (!helpReq) return res.status(404).json({ message: 'Help request not found.' });

    await sendHelpResponseEmail(
      helpReq.user.email,
      helpReq.user.name,
      helpReq.topic,
      adminResponse
    ).catch(console.error);

    res.json({ message: 'Response sent.', helpReq });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── Dashboard Stats ───────────────────────────────────────────────────────
router.get('/stats', async (req, res) => {
  try {
    const [totalUsers, pendingUsers, approvedUsers, totalNotes, openHelp, pendingDownloads] =
      await Promise.all([
        User.countDocuments({ role: 'user' }),
        User.countDocuments({ status: 'pending' }),
        User.countDocuments({ status: 'approved' }),
        Note.countDocuments(),
        HelpRequest.countDocuments({ status: 'open' }),
        DownloadRequest.countDocuments({ status: 'pending' }),
      ]);
    res.json({ totalUsers, pendingUsers, approvedUsers, totalNotes, openHelp, pendingDownloads });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
