const mongoose = require('mongoose');

const commitSchema = new mongoose.Schema({
  projectId: {
    type: String,
    required: true,
    index: true,
  },
  fileId: {
    type: String,
    required: true,
    index: true,
  },
  userId: {
    type: String,
    required: true,
  },
  userName: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
    maxlength: 500,
  },
  code: {
    type: String,
    required: true,
  },
  previousCode: {
    type: String,
    default: '',
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true,
  },
  linesDiff: {
    type: Number,
    default: 0,
  },
  additions: {
    type: Number,
    default: 0,
  },
  deletions: {
    type: Number,
    default: 0,
  },
  isRevert: {
    type: Boolean,
    default: false,
  },
  revertedFromCommitId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Commit',
    default: null,
  },
  tags: [String], // For tagging important commits/releases
  branch: {
    type: String,
    default: 'main',
  },
});

// Indexes for efficient querying
commitSchema.index({ projectId: 1, timestamp: -1 });
commitSchema.index({ fileId: 1, timestamp: -1 });
commitSchema.index({ userId: 1, timestamp: -1 });

module.exports = mongoose.model('Commit', commitSchema);
