const mongoose = require('mongoose');

const downloadRequestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    fileId: {
      type: String,
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'denied'],
      default: 'pending',
    },
    adminNote: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

// Prevent duplicate requests for same user + file
downloadRequestSchema.index({ user: 1, fileId: 1 }, { unique: true });

module.exports = mongoose.model('DownloadRequest', downloadRequestSchema);
