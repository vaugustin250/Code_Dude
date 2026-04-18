const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    language: {
      type: String,
      default: 'javascript',
    },
    tags: [String],
    // Team members - array of user IDs who have access
    members: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        role: {
          type: String,
          enum: ['owner', 'admin', 'editor', 'viewer'],
          default: 'editor',
        },
        joinedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    // Project files
    files: [
      {
        fileName: String,
        fileSize: Number,
        fileType: String,
        fileUrl: String,
        content: {  // ADD CONTENT FIELD TO STORE FILE DATA
          type: String,
          default: '',
        },
        uploadedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        uploadedAt: {
          type: Date,
          default: Date.now,
        },
        lastCommitId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Commit',
        },
        lastCommitMessage: String,
        lastCommitBy: String,
        lastCommitTime: Date,
      },
    ],
    notes: {
      type: String,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    // Activity history for the project
    activities: [
      {
        type: {
          type: String,
          enum: ['user-joined', 'user-left', 'file-opened', 'file-closed', 'code-change', 'code-executing', 'execution', 'commit', 'folder-created', 'folder-deleted'],
        },
        userName: String,
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        fileId: String,
        fileName: String,
        folderName: String,
        folderId: String,
        message: String,
        commitId: String,
        language: String,
        success: Boolean,
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', projectSchema);
