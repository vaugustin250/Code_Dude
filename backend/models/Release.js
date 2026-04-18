const mongoose = require('mongoose');

const releaseSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  version: {
    type: String,
    required: true,
    // format: v1.0.0 or 1.0.0
    validate: {
      validator: (v) => /^v?\d+\.\d+\.\d+$/.test(v),
      message: 'Version must follow semantic versioning (e.g., v1.0.0 or 1.0.0)'
    }
  },
  name: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  releaseNotes: {
    type: String,
    default: ''
    // changelog, what's new, bug fixes
  },
  branchName: {
    type: String,
    default: 'main'
    // branch this was released from
  },
  relatedCommits: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Commit'
    }
  ],
  relatedIssues: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Issue'
    }
  ],
  status: {
    type: String,
    enum: ['draft', 'prerelease', 'released', 'deprecated'],
    default: 'draft'
  },
  createdBy: {
    userId: mongoose.Schema.Types.ObjectId,
    userName: String
  },
  releasedAt: Date,
  tags: [String], // additional tags like: stable, beta, hotfix
  downloadUrl: String,
  artifacts: [
    {
      name: String,
      url: String,
      size: Number,
      uploadedAt: Date
    }
  ],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for fast queries
releaseSchema.index({ projectId: 1, version: 1 }, { unique: true });
releaseSchema.index({ projectId: 1, status: 1 });
releaseSchema.index({ projectId: 1, releasedAt: -1 });

module.exports = mongoose.model('Release', releaseSchema);
