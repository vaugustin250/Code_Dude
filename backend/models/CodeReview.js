/**
 * Code Review Model - Manage code reviews and pull requests
 */

const mongoose = require('mongoose');

const codeReviewSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  
  // Review metadata
  title: {
    type: String,
    required: true
  },
  
  description: {
    type: String
  },
  
  // Source and target
  sourceFileId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CodeFile',
    required: true
  },
  
  targetBranch: {
    type: String,
    default: 'main'
  },
  
  sourceBranch: {
    type: String,
    required: true
  },
  
  // Code changes
  oldCode: {
    type: String,
    required: true
  },
  
  newCode: {
    type: String,
    required: true
  },
  
  diff: {
    type: Array,
    default: []
  },
  
  // Review status
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'merged', 'closed'],
    default: 'pending'
  },
  
  // Approvers and reviewers
  author: {
    userId: mongoose.Schema.Types.ObjectId,
    userName: String,
    createdAt: Date
  },
  
  reviewers: [{
    userId: mongoose.Schema.Types.ObjectId,
    userName: String,
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'requested-changes'],
      default: 'pending'
    },
    submittedAt: Date,
    comment: String
  }],
  
  // Comments on code lines
  lineComments: [{
    lineNumber: Number,
    fileId: mongoose.Schema.Types.ObjectId,
    authorId: mongoose.Schema.Types.ObjectId,
    authorName: String,
    content: String,
    replies: [{
      authorId: mongoose.Schema.Types.ObjectId,
      authorName: String,
      content: String,
      createdAt: Date
    }],
    resolved: Boolean,
    createdAt: Date
  }],
  
  // Overall comments
  comments: [{
    authorId: mongoose.Schema.Types.ObjectId,
    authorName: String,
    content: String,
    createdAt: Date,
    updatedAt: Date
  }],
  
  // Metadata
  mergedBy: {
    userId: mongoose.Schema.Types.ObjectId,
    userName: String,
    mergedAt: Date
  },
  
  rejectedReason: String,
  rejectedAt: Date,
  
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
codeReviewSchema.index({ projectId: 1, status: 1 });
codeReviewSchema.index({ 'author.userId': 1 });

module.exports = mongoose.model('CodeReview', codeReviewSchema);
