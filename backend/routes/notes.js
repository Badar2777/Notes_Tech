const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const Note = require('../models/Note');
const DownloadRequest = require('../models/DownloadRequest');
const { protect } = require('../middleware/auth');

// All routes require approved user
router.use(protect);

// GET /api/notes  — list all notes with user's download request status
router.get('/', async (req, res) => {
  try {
    const { category, type } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (type) filter.type = type;

    const notes = await Note.find(filter).sort({ createdAt: -1 });

    // Attach user's download request status to each note
    const noteIds = notes.map((n) => n._id.toString());
    const userRequests = await DownloadRequest.find({
      user: req.user._id,
      fileId: { $in: noteIds },
    });

    const requestMap = {};
    userRequests.forEach((r) => {
      requestMap[r.fileId] = r.status;
    });

    const notesWithStatus = notes.map((n) => ({
      ...n.toObject(),
      downloadStatus: requestMap[n._id.toString()] || null,
    }));

    res.json({ notes: notesWithStatus });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// POST /api/notes/:id/request-download
router.post('/:id/request-download', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'Note not found.' });

    const existing = await DownloadRequest.findOne({
      user: req.user._id,
      fileId: req.params.id,
    });
    if (existing)
      return res.status(409).json({
        message: `Download request already ${existing.status}.`,
        status: existing.status,
      });

    const request = await DownloadRequest.create({
      user: req.user._id,
      fileId: req.params.id,
      fileName: note.fileName,
      category: note.category,
      status: 'pending',
    });

    res.status(201).json({ message: 'Download request submitted.', request });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/notes/:id/download  — secure file download (only if approved)
router.get('/:id/download', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'Note not found.' });

    const approved = await DownloadRequest.findOne({
      user: req.user._id,
      fileId: req.params.id,
      status: 'approved',
    });
    if (!approved)
      return res.status(403).json({ message: 'Download not approved for this file.' });

    const filePath = path.join(__dirname, '../uploads', note.filePath);
    if (!fs.existsSync(filePath))
      return res.status(404).json({ message: 'File not found on server.' });

    res.download(filePath, note.fileName);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/notes/:id/view  — inline view for cheatsheets (PDF)
router.get('/:id/view', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'Note not found.' });

    const filePath = path.join(__dirname, '../uploads', note.filePath);
    if (!fs.existsSync(filePath))
      return res.status(404).json({ message: 'File not found on server.' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline');
    fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
