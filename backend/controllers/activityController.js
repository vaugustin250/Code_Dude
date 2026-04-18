const Activity = require('../models/Activity');
const Project = require('../models/Project');

// ============ LOG ACTIVITIES ============

/**
 * Log file created
 */
exports.logFileCreated = async (projectId, userId, userName, fileName, fileId) => {
  try {
    await Activity.logActivity({
      projectId,
      userId,
      userName,
      actionType: 'FILE_CREATED',
      description: `Created file ${fileName}`,
      details: {
        fileId,
        fileName,
      },
    });
  } catch (error) {
    console.error('Error logging file creation:', error);
  }
};

/**
 * Log file modified
 */
exports.logFileModified = async (projectId, userId, userName, fileName, fileId) => {
  try {
    await Activity.logActivity({
      projectId,
      userId,
      userName,
      actionType: 'FILE_MODIFIED',
      description: `Modified file ${fileName}`,
      details: {
        fileId,
        fileName,
      },
    });
  } catch (error) {
    console.error('Error logging file modification:', error);
  }
};

/**
 * Log code commit
 */
exports.logCodeCommit = async (projectId, userId, userName, commitMessage, commitId, filesChanged) => {
  try {
    await Activity.logActivity({
      projectId,
      userId,
      userName,
      actionType: 'CODE_COMMITTED',
      description: `Committed code: "${commitMessage}"`,
      details: {
        commitId,
        commitMessage,
        filesChanged,
      },
    });
  } catch (error) {
    console.error('Error logging commit:', error);
  }
};

/**
 * Log PR created
 */
exports.logPRCreated = async (projectId, userId, userName, prTitle, prId) => {
  try {
    await Activity.logActivity({
      projectId,
      userId,
      userName,
      actionType: 'PR_CREATED',
      description: `Created pull request: ${prTitle}`,
      details: {
        prId,
        prTitle,
      },
    });
  } catch (error) {
    console.error('Error logging PR creation:', error);
  }
};

/**
 * Log PR approved
 */
exports.logPRApproved = async (projectId, userId, userName, prTitle, prId) => {
  try {
    await Activity.logActivity({
      projectId,
      userId,
      userName,
      actionType: 'PR_APPROVED',
      description: `Approved pull request: ${prTitle}`,
      details: {
        prId,
        prTitle,
      },
    });
  } catch (error) {
    console.error('Error logging PR approval:', error);
  }
};

/**
 * Log PR merged
 */
exports.logPRMerged = async (projectId, userId, userName, prTitle, prId) => {
  try {
    await Activity.logActivity({
      projectId,
      userId,
      userName,
      actionType: 'PR_MERGED',
      description: `Merged pull request: ${prTitle}`,
      details: {
        prId,
        prTitle,
      },
    });
  } catch (error) {
    console.error('Error logging PR merge:', error);
  }
};

/**
 * Log team member added
 */
exports.logTeamMemberAdded = async (projectId, userId, userName, memberId, memberName, role) => {
  try {
    await Activity.logActivity({
      projectId,
      userId,
      userName,
      actionType: 'TEAM_MEMBER_ADDED',
      description: `Added team member: ${memberName} (${role})`,
      details: {
        memberId,
        memberName,
        newRole: role,
      },
    });
  } catch (error) {
    console.error('Error logging member addition:', error);
  }
};

/**
 * Log team member removed
 */
exports.logTeamMemberRemoved = async (projectId, userId, userName, memberId, memberName) => {
  try {
    await Activity.logActivity({
      projectId,
      userId,
      userName,
      actionType: 'TEAM_MEMBER_REMOVED',
      description: `Removed team member: ${memberName}`,
      details: {
        memberId,
        memberName,
      },
    });
  } catch (error) {
    console.error('Error logging member removal:', error);
  }
};

/**
 * Log team role changed
 */
exports.logTeamRoleChanged = async (projectId, userId, userName, memberId, memberName, oldRole, newRole) => {
  try {
    await Activity.logActivity({
      projectId,
      userId,
      userName,
      actionType: 'TEAM_ROLE_CHANGED',
      description: `Changed role for ${memberName}: ${oldRole} → ${newRole}`,
      details: {
        memberId,
        memberName,
        oldRole,
        newRole,
      },
    });
  } catch (error) {
    console.error('Error logging role change:', error);
  }
};

/**
 * Log project created
 */
exports.logProjectCreated = async (projectId, userId, userName, projectName) => {
  try {
    await Activity.logActivity({
      projectId,
      userId,
      userName,
      actionType: 'PROJECT_CREATED',
      description: `Created project: ${projectName}`,
      details: {
        newValue: projectName,
      },
    });
  } catch (error) {
    console.error('Error logging project creation:', error);
  }
};

/**
 * Log project updated
 */
exports.logProjectUpdated = async (projectId, userId, userName, projectName) => {
  try {
    await Activity.logActivity({
      projectId,
      userId,
      userName,
      actionType: 'PROJECT_SETTINGS_UPDATED',
      description: `Updated project settings: ${projectName}`,
      details: {
        newValue: projectName,
      },
    });
  } catch (error) {
    console.error('Error logging project update:', error);
  }
};

/**
 * Log project deleted
 */
exports.logProjectDeleted = async (projectId, userId, userName, projectName) => {
  try {
    await Activity.logActivity({
      projectId,
      userId,
      userName,
      actionType: 'PROJECT_DELETED',
      description: `Deleted project: ${projectName}`,
      details: {
        oldValue: projectName,
      },
    });
  } catch (error) {
    console.error('Error logging project deletion:', error);
  }
};

/**
 * Log code executed
 */
exports.logCodeExecuted = async (projectId, userId, userName, language) => {
  try {
    await Activity.logActivity({
      projectId,
      userId,
      userName,
      actionType: 'CODE_EXECUTED',
      description: `Executed ${language} code`,
      details: {
        newValue: language,
      },
    });
  } catch (error) {
    console.error('Error logging code execution:', error);
  }
};

/**
 * Log package installed
 */
exports.logPackageInstalled = async (projectId, userId, userName, packageName) => {
  try {
    await Activity.logActivity({
      projectId,
      userId,
      userName,
      actionType: 'PACKAGE_INSTALLED',
      description: `Installed package: ${packageName}`,
      details: {
        newValue: packageName,
      },
    });
  } catch (error) {
    console.error('Error logging package install:', error);
  }
};

/**
 * Log test run
 */
exports.logTestRun = async (projectId, userId, userName, testsPassed, testsFailed) => {
  try {
    const status = testsFailed === 0 ? '✓ All tests passed' : `✗ ${testsFailed} tests failed`;
    await Activity.logActivity({
      projectId,
      userId,
      userName,
      actionType: 'TEST_RUN',
      description: `Ran tests: ${status} (${testsPassed} passed, ${testsFailed} failed)`,
      details: {
        testsPassed,
        testsFailed,
      },
    });
  } catch (error) {
    console.error('Error logging test run:', error);
  }
};

/**
 * Log code formatted
 */
exports.logCodeFormatted = async (projectId, userId, userName, fileName) => {
  try {
    await Activity.logActivity({
      projectId,
      userId,
      userName,
      actionType: 'CODE_FORMATTED',
      description: `Formatted code in ${fileName}`,
      details: {
        fileName,
      },
    });
  } catch (error) {
    console.error('Error logging code format:', error);
  }
};

/**
 * Log environment variable added
 */
exports.logEnvVarAdded = async (projectId, userId, userName, varName, environment) => {
  try {
    await Activity.logActivity({
      projectId,
      userId,
      userName,
      actionType: 'ENV_VAR_ADDED',
      description: `Added environment variable: ${varName} (${environment})`,
      details: {
        newValue: varName,
        newRole: environment,
      },
    });
  } catch (error) {
    console.error('Error logging env var addition:', error);
  }
};

/**
 * Log user joined
 */
exports.logUserJoined = async (projectId, userId, userName) => {
  try {
    await Activity.logActivity({
      projectId,
      userId,
      userName,
      actionType: 'USER_JOINED',
      description: `${userName} joined the project`,
      details: {},
    });
  } catch (error) {
    console.error('Error logging user joined:', error);
  }
};

/**
 * Log folder created
 */
exports.logFolderCreated = async (projectId, userId, userName, folderName, folderId) => {
  try {
    await Activity.logActivity({
      projectId,
      userId,
      userName,
      actionType: 'FOLDER_CREATED',
      description: `Created folder ${folderName}`,
      details: {
        folderId,
        folderName,
      },
    });
  } catch (error) {
    console.error('Error logging folder creation:', error);
  }
};

/**
 * Log folder deleted
 */
exports.logFolderDeleted = async (projectId, userId, userName, folderName, folderId) => {
  try {
    await Activity.logActivity({
      projectId,
      userId,
      userName,
      actionType: 'FOLDER_DELETED',
      description: `Deleted folder ${folderName}`,
      details: {
        folderId,
        folderName,
      },
    });
  } catch (error) {
    console.error('Error logging folder deletion:', error);
  }
};

/**
 * Log file deleted
 */
exports.logFileDeleted = async (projectId, userId, userName, fileName, fileId) => {
  try {
    await Activity.logActivity({
      projectId,
      userId,
      userName,
      actionType: 'FILE_DELETED',
      description: `Deleted file ${fileName}`,
      details: {
        fileId,
        fileName,
      },
    });
  } catch (error) {
    console.error('Error logging file deletion:', error);
  }
};

/**
 * Log file uploaded
 */
exports.logFileUploaded = async (projectId, userId, userName, fileName, fileId) => {
  try {
    await Activity.logActivity({
      projectId,
      userId,
      userName,
      actionType: 'FILE_UPLOADED',
      description: `Uploaded file ${fileName}`,
      details: {
        fileId,
        fileName,
      },
    });
  } catch (error) {
    console.error('Error logging file upload:', error);
  }
};

// ============ RETRIEVE ACTIVITIES ============

/**
 * Get project activity timeline
 * @route   GET /api/activities/project/:projectId
 * @access  Private
 */
exports.getProjectTimeline = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { limit = 50, page = 1 } = req.query;

    // Check if user has access to project
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const skip = (page - 1) * limit;
    const activities = await Activity.getProjectTimeline(projectId, limit, skip);
    const total = await Activity.countDocuments({ projectId });

    res.json({
      activities,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching project timeline:', error);
    res.status(500).json({ message: 'Error fetching activity timeline' });
  }
};

/**
 * Get recent activities (latest 20)
 * @route   GET /api/activities/project/:projectId/recent
 * @access  Private
 */
exports.getRecentActivities = async (req, res) => {
  try {
    const { projectId } = req.params;

    // Build query that matches both ObjectId and string formats
    let query = {};
    if (projectId && projectId !== 'undefined') {
      try {
        const mongoose = require('mongoose');
        const objectId = mongoose.Types.ObjectId(projectId);
        query = { projectId: { $in: [objectId, projectId] } };
      } catch (e) {
        query = { projectId };
      }
    }

    const activities = await Activity.find(query)
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    res.json(activities);
  } catch (error) {
    console.error('Error fetching recent activities:', error);
    res.status(500).json({ message: 'Error fetching activities' });
  }
};

/**
 * Get activities by type
 * @route   GET /api/activities/project/:projectId/type/:actionType
 * @access  Private
 */
exports.getActivitiesByType = async (req, res) => {
  try {
    const { projectId, actionType } = req.params;
    const { limit = 20 } = req.query;

    const activities = await Activity.getActivitiesByType(projectId, actionType, limit);

    res.json(activities);
  } catch (error) {
    console.error('Error fetching activities by type:', error);
    res.status(500).json({ message: 'Error fetching activities' });
  }
};

/**
 * Get user activities
 * @route   GET /api/activities/user/:userId
 * @access  Private
 */
exports.getUserActivities = async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit = 20 } = req.query;

    const activities = await Activity.getUserActivities(userId, limit);

    res.json(activities);
  } catch (error) {
    console.error('Error fetching user activities:', error);
    res.status(500).json({ message: 'Error fetching user activities' });
  }
};

/**
 * Get activities by date range
 * @route   GET /api/activities/project/:projectId/range
 * @access  Private
 */
exports.getActivitiesByDateRange = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { startDate, endDate, limit = 100 } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'startDate and endDate required' });
    }

    const activities = await Activity.getActivitiesByDateRange(
      projectId,
      startDate,
      endDate,
      limit
    );

    res.json(activities);
  } catch (error) {
    console.error('Error fetching activities by date range:', error);
    res.status(500).json({ message: 'Error fetching activities' });
  }
};

/**
 * Get activity stats
 * @route   GET /api/activities/project/:projectId/stats
 * @access  Private
 */
exports.getActivityStats = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { days = 7 } = req.query;

    const stats = await Activity.getActivityStats(projectId, days);

    res.json(stats);
  } catch (error) {
    console.error('Error fetching activity stats:', error);
    res.status(500).json({ message: 'Error fetching activity stats' });
  }
};

/**
 * Get activity summary
 * @route   GET /api/activities/project/:projectId/summary
 * @access  Private
 */
exports.getActivitySummary = async (req, res) => {
  try {
    const { projectId } = req.params;

    const totalActivities = await Activity.countDocuments({ projectId });
    const recentActivities = await Activity.find({ projectId })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    const activityTypes = await Activity.aggregate([
      { $match: { projectId: require('mongoose').Types.ObjectId(projectId) } },
      {
        $group: {
          _id: '$actionType',
          count: { $sum: 1 },
        },
      },
    ]);

    const topContributors = await Activity.aggregate([
      { $match: { projectId: require('mongoose').Types.ObjectId(projectId) } },
      {
        $group: {
          _id: '$userId',
          userName: { $first: '$userName' },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    res.json({
      totalActivities,
      recentActivities,
      activityTypes,
      topContributors,
    });
  } catch (error) {
    console.error('Error fetching activity summary:', error);
    res.status(500).json({ message: 'Error fetching activity summary' });
  }
};

/**
 * Export activities (CSV/JSON)
 * @route   GET /api/activities/project/:projectId/export
 * @access  Private
 */
exports.exportActivities = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { format = 'json', days = 30 } = req.query;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const activities = await Activity.find({
      projectId,
      createdAt: { $gte: startDate },
    }).lean();

    if (format === 'csv') {
      // Convert to CSV
      const csv = [
        ['Timestamp', 'User', 'Action', 'Description'],
        ...activities.map((a) => [a.createdAt, a.userName, a.actionType, a.description]),
      ]
        .map((row) => row.map((cell) => `"${cell}"`).join(','))
        .join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="activities.csv"');
      res.send(csv);
    } else {
      // JSON format
      res.json(activities);
    }
  } catch (error) {
    console.error('Error exporting activities:', error);
    res.status(500).json({ message: 'Error exporting activities' });
  }
};
