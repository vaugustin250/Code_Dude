const mongoose = require('mongoose');

const branchSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    // branch names like: main, develop, feature/auth, hotfix/bug-123
    validate: {
      validator: (v) => /^[a-zA-Z0-9\-_\/]+$/.test(v),
      message: 'Branch name can only contain letters, numbers, hyphens, underscores, and forward slashes'
    }
  },
  description: {
    type: String,
    default: ''
  },
  createdBy: {
    userId: mongoose.Schema.Types.ObjectId,
    userName: String
  },
  isProtected: {
    type: Boolean,
    default: false
    // if true: requires PR + approval to merge
  },
  protectionRules: {
    requireApprovals: {
      type: Number,
      default: 1
      // number of required approvals to merge
    },
    requireStatusChecks: {
      type: Boolean,
      default: false
      // if true: all checks must pass
    }
  },
  latestCommitHash: {
    type: String,
    default: null
  },
  latestCommitMessage: {
    type: String,
    default: null
  },
  latestCommitAuthor: {
    userId: mongoose.Schema.Types.ObjectId,
    userName: String
  },
  latestCommitTime: {
    type: Date,
    default: null
  },
  isDefault: {
    type: Boolean,
    default: false
    // main branch or equivalent
  },
  baseCommitId: {
    // reference to commit this branch was created from
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Commit',
    default: null
  },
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
branchSchema.index({ projectId: 1, name: 1 }, { unique: true });
branchSchema.index({ projectId: 1, isDefault: 1 });

module.exports = mongoose.model('Branch', branchSchema);
