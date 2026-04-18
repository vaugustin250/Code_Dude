const mongoose = require('mongoose');

const webhookSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  name: {
    type: String,
    required: true,
    maxlength: 100
  },
  description: {
    type: String,
    default: ''
  },
  url: {
    type: String,
    required: true,
    validate: {
      validator: (v) => /^https?:\/\/.+/.test(v),
      message: 'URL must be a valid HTTP/HTTPS endpoint'
    }
  },
  events: [
    {
      type: String,
      enum: [
        'commit.created',
        'commit.reverted',
        'branch.created',
        'branch.deleted',
        'branch.merged',
        'pr.created',
        'pr.approved',
        'pr.rejected',
        'pr.merged',
        'issue.created',
        'issue.updated',
        'issue.closed',
        'release.created',
        'release.published'
      ]
    }
  ],
  isActive: {
    type: Boolean,
    default: true
  },
  secret: {
    type: String,
    // used for HMAC signature verification
  },
  retryPolicy: {
    maxRetries: {
      type: Number,
      default: 3
    },
    retryDelay: {
      type: Number,
      default: 5000
      // milliseconds
    }
  },
  headers: {
    type: Map,
    of: String,
    default: new Map()
    // custom headers to send with webhook
  },
  deliveries: [
    {
      eventId: String,
      eventType: String,
      payload: mongoose.Schema.Types.Mixed,
      statusCode: Number,
      response: String,
      duration: Number,
      timestamp: {
        type: Date,
        default: Date.now
      },
      retryCount: {
        type: Number,
        default: 0
      }
    }
  ],
  createdBy: {
    userId: mongoose.Schema.Types.ObjectId,
    userName: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  lastDeliveredAt: Date,
  recentFailures: {
    type: Number,
    default: 0
  }
});

// Index
webhookSchema.index({ projectId: 1, isActive: 1 });

module.exports = mongoose.model('Webhook', webhookSchema);
