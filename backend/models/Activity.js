const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: false,
      index: true, // For fast queries
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
      index: true,
    },
    userName: {
      type: String,
      required: false,
      default: 'Unknown',
    },
    userAvatar: {
      type: String,
      default: null,
    },
    actionType: {
      type: String,
      enum: [
        // File operations
        'FILE_CREATED',
        'FILE_MODIFIED',
        'FILE_DELETED',
        'FILE_UPLOADED',
        'FOLDER_CREATED',
        'FOLDER_DELETED',

        // Code changes
        'CODE_COMMITTED',
        'CODE_EXECUTED',
        'CODE_REVIEWED',
        'PR_CREATED',
        'PR_APPROVED',
        'PR_REJECTED',
        'PR_MERGED',
        'PR_COMMENTED',
        'PR_COMMENT_REPLIED',

        // Team actions
        'TEAM_MEMBER_ADDED',
        'TEAM_MEMBER_REMOVED',
        'TEAM_ROLE_CHANGED',

        // Project changes
        'PROJECT_CREATED',
        'PROJECT_RENAMED',
        'PROJECT_SETTINGS_UPDATED',
        'PROJECT_DELETED',
        'ENV_VAR_ADDED',
        'ENV_VAR_MODIFIED',
        'ENV_VAR_DELETED',

        // Code quality
        'TEST_RUN',
        'LINT_RUN',
        'CODE_FORMATTED',
        'PACKAGE_INSTALLED',

        // Chat
        'MESSAGE_SENT',
        'AI_RESPONSE',

        // Real-time
        'USER_JOINED',
        'USER_LEFT',
      ],
      required: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
    },
    details: {
      fileId: mongoose.Schema.Types.ObjectId,
      fileName: String,
      commitId: mongoose.Schema.Types.ObjectId,
      commitMessage: String,
      prId: mongoose.Schema.Types.ObjectId,
      prTitle: String,
      lineNumber: Number,
      comment: String,
      oldValue: String,
      newValue: String,
      testsPassed: Number,
      testsFailed: Number,
      memberId: mongoose.Schema.Types.ObjectId,
      memberName: String,
      newRole: String,
      oldRole: String,
    },
    metadata: {
      ipAddress: String,
      userAgent: String,
      relatedIds: [mongoose.Schema.Types.ObjectId], // Files, PRs, commits affected
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true, // For time-based queries
    },
  },
  {
    collection: 'activities',
  }
);

// Compound indexes for fast querying
activitySchema.index({ projectId: 1, createdAt: -1 });
activitySchema.index({ userId: 1, createdAt: -1 });
activitySchema.index({ projectId: 1, actionType: 1, createdAt: -1 });

// Static method to log activity
activitySchema.statics.logActivity = async function (activityData) {
  try {
    // Prepare data object - only include fields if they have valid values
    const data = {
      actionType: activityData.actionType,
      userName: activityData.userName || 'Unknown',
      userAvatar: activityData.userAvatar || null,
    };

    // Only add projectId if it's valid (not undefined, not "undefined" string, not null)
    if (activityData.projectId && 
        activityData.projectId !== 'undefined' && 
        activityData.projectId !== null) {
      try {
        if (typeof activityData.projectId === 'string') {
          data.projectId = mongoose.Types.ObjectId(activityData.projectId);
        } else {
          data.projectId = activityData.projectId;
        }
      } catch (e) {
        console.warn('Could not convert projectId to ObjectId:', activityData.projectId, '- using as string');
        // If conversion fails, store as string
        data.projectId = activityData.projectId;
      }
    }

    // Only add userId if it's valid (not undefined, not "undefined" string, not null)
    if (activityData.userId && 
        activityData.userId !== 'undefined' && 
        activityData.userId !== null) {
      try {
        if (typeof activityData.userId === 'string') {
          data.userId = mongoose.Types.ObjectId(activityData.userId);
        } else {
          data.userId = activityData.userId;
        }
      } catch (e) {
        console.warn('Could not convert userId to ObjectId:', activityData.userId, '- using as string');
        // If conversion fails, store as string
        data.userId = activityData.userId;
      }
    }

    const activity = new this({
      ...data,
      description: activityData.description,
      details: activityData.details || {},
      metadata: activityData.metadata || {},
    });

    await activity.save();
    console.log('✅ Activity logged successfully:', activity._id);
    return activity;
  } catch (error) {
    console.error('❌ Error logging activity:', error.message);
    // Don't throw - just log the error and continue
    return null;
  }
};

// Instance method to format for frontend
activitySchema.methods.toFrontend = function () {
  return {
    id: this._id,
    userId: this.userId,
    userName: this.userName,
    userAvatar: this.userAvatar,
    actionType: this.actionType,
    description: this.description,
    details: this.details,
    timestamp: this.createdAt,
    timeAgo: this.getTimeAgo(),
  };
};

// Instance method to get relative time
activitySchema.methods.getTimeAgo = function () {
  const now = Date.now();
  const diff = now - this.createdAt.getTime();

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;

  return this.createdAt.toLocaleDateString();
};

// Static method to get project activity timeline
activitySchema.statics.getProjectTimeline = async function (projectId, limit = 50, skip = 0) {
  try {
    // Build query that matches both ObjectId and string formats
    let query = {};
    if (projectId && projectId !== 'undefined') {
      try {
        const objectId = mongoose.Types.ObjectId(projectId);
        query = { projectId: { $in: [objectId, projectId] } };
      } catch (e) {
        query = { projectId };
      }
    }

    const activities = await this.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .lean();

    return activities.map((activity) => ({
      id: activity._id,
      userId: activity.userId,
      userName: activity.userName,
      userAvatar: activity.userAvatar,
      actionType: activity.actionType,
      description: activity.description,
      details: activity.details,
      timestamp: activity.createdAt,
    }));
  } catch (error) {
    console.error('Error fetching project timeline:', error);
    throw error;
  }
};

// Static method to get user's activities
activitySchema.statics.getUserActivities = async function (userId, limit = 20) {
  try {
    return await this.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
  } catch (error) {
    console.error('Error fetching user activities:', error);
    throw error;
  }
};

// Static method to filter activities by type
activitySchema.statics.getActivitiesByType = async function (projectId, actionType, limit = 20) {
  try {
    // Build query that matches both ObjectId and string formats
    let query = { actionType };
    if (projectId && projectId !== 'undefined') {
      try {
        const objectId = mongoose.Types.ObjectId(projectId);
        query.projectId = { $in: [objectId, projectId] };
      } catch (e) {
        query.projectId = projectId;
      }
    }

    return await this.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
  } catch (error) {
    console.error('Error fetching activities by type:', error);
    throw error;
  }
};

// Static method to get activities within date range
activitySchema.statics.getActivitiesByDateRange = async function (
  projectId,
  startDate,
  endDate,
  limit = 100
) {
  try {
    // Build query that matches both ObjectId and string formats
    let query = {
      createdAt: {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      },
    };
    if (projectId && projectId !== 'undefined') {
      try {
        const objectId = mongoose.Types.ObjectId(projectId);
        query.projectId = { $in: [objectId, projectId] };
      } catch (e) {
        query.projectId = projectId;
      }
    }

    return await this.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
  } catch (error) {
    console.error('Error fetching activities by date range:', error);
    throw error;
  }
};

// Static method to get activity summary stats
activitySchema.statics.getActivityStats = async function (projectId, days = 7) {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const stats = await this.aggregate([
      {
        $match: {
          projectId: mongoose.Types.ObjectId(projectId),
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: '$actionType',
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
    ]);

    return stats;
  } catch (error) {
    console.error('Error calculating activity stats:', error);
    throw error;
  }
};

module.exports = mongoose.model('Activity', activitySchema);
