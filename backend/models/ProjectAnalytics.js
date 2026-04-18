/**
 * Project Analytics Model - Track statistics
 */

const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  
  // Code metrics
  codeMetrics: {
    totalLines: {
      type: Number,
      default: 0
    },
    totalFiles: {
      type: Number,
      default: 0
    },
    languages: [{
      language: String,
      lines: Number,
      files: Number,
      percentage: Number
    }],
    complexity: {
      cyclomatic: Number,
      maintainability: Number
    }
  },
  
  // Activity metrics
  activityMetrics: {
    totalCommits: {
      type: Number,
      default: 0
    },
    totalChanges: {
      type: Number,
      default: 0
    },
    averageCommitSize: {
      type: Number,
      default: 0
    },
    mostActiveDay: String,
    mostActiveHour: Number
  },
  
  // Team metrics
  teamMetrics: {
    totalMembers: {
      type: Number,
      default: 0
    },
    activeMembers: {
      type: Number,
      default: 0
    },
    contributorStats: [{
      userId: mongoose.Schema.Types.ObjectId,
      userName: String,
      commits: Number,
      linesAdded: Number,
      linesRemoved: Number,
      filesChanged: Number,
      lastContributedAt: Date
    }],
    collaborationScore: Number
  },
  
  // Test metrics
  testMetrics: {
    totalTests: {
      type: Number,
      default: 0
    },
    testsPassed: {
      type: Number,
      default: 0
    },
    testsFailed: {
      type: Number,
      default: 0
    },
    coveragePercentage: {
      type: Number,
      default: 0
    },
    lastTestRunAt: Date
  },
  
  // Quality metrics
  qualityMetrics: {
    issues: {
      type: Number,
      default: 0
    },
    warnings: {
      type: Number,
      default: 0
    },
    codeSmells: {
      type: Number,
      default: 0
    },
    technicalDebt: Number
  },
  
  // Performance metrics
  performanceMetrics: {
    averageExecutionTime: Number,
    slowestFunction: String,
    slowestFunctionTime: Number,
    memoryUsage: Number
  },
  
  // Trends
  trends: [{
    date: Date,
    commits: Number,
    linesAdded: Number,
    linesRemoved: Number,
    activeUsers: Number,
    testsRun: Number,
    passRate: Number
  }],
  
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

analyticsSchema.index({ projectId: 1 });
analyticsSchema.index({ 'teamMetrics.contributorStats.userId': 1 });

module.exports = mongoose.model('ProjectAnalytics', analyticsSchema);
