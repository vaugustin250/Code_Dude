const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  title: {
    type: String,
    required: true,
    maxlength: 200
  },
  description: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    enum: ['bug', 'feature', 'enhancement', 'documentation', 'task', 'question'],
    default: 'task'
  },
  status: {
    type: String,
    enum: ['open', 'in-progress', 'closed', 'on-hold'],
    default: 'open'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  labels: [String], // tags like: frontend, backend, urgent
  assignee: {
    userId: mongoose.Schema.Types.ObjectId,
    userName: String
  },
  assignees: [
    {
      userId: mongoose.Schema.Types.ObjectId,
      userName: String,
      assignedAt: Date
    }
  ],
  creator: {
    userId: mongoose.Schema.Types.ObjectId,
    userName: String
  },
  relatedCommits: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Commit'
    }
  ],
  relatedBranch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch'
    // branch created to fix/implement this issue
  },
  comments: [
    {
      userId: mongoose.Schema.Types.ObjectId,
      userName: String,
      text: String,
      createdAt: {
        type: Date,
        default: Date.now
      }
    }
  ],
  attachments: [
    {
      fileName: String,
      url: String,
      uploadedAt: Date
    }
  ],
  dueDate: Date,
  estimatedHours: Number, // effort estimation
  actualHours: Number, // time spent
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  closedAt: Date,
  closedBy: {
    userId: mongoose.Schema.Types.ObjectId,
    userName: String
  }
});

// Indexes
issueSchema.index({ projectId: 1, status: 1 });
issueSchema.index({ projectId: 1, priority: 1 });
issueSchema.index({ projectId: 1, 'assignee.userId': 1 });

module.exports = mongoose.model('Issue', issueSchema);
