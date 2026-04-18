const mongoose = require('mongoose');

const codeFileSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      default: '',
    },
    isFolder: {
      type: Boolean,
      default: false,
      index: true,
    },
    parentFolderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CodeFile',
      default: null,
      index: true,
    },
    path: {
      type: String,
      default: '',
    },
    fileType: {
      type: String,
      default: 'text',
    },
    fileSize: {
      type: Number,
      default: 0,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    lastCommitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Commit',
      default: null,
    },
    lastCommitMessage: String,
    lastCommitBy: String,
    lastCommitTime: Date,
  },
  { timestamps: true }
);

// Indexes for efficient queries
codeFileSchema.index({ projectId: 1, isFolder: 1 });
codeFileSchema.index({ parentFolderId: 1 });
codeFileSchema.index({ projectId: 1, parentFolderId: 1 });

module.exports = mongoose.model('CodeFile', codeFileSchema);
