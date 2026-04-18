const express = require('express');
const router = express.Router();
const CommitManager = require('../utils/commitManager');
const CodeFile = require('../models/CodeFile');
const Activity = require('../models/Activity');

/**
 * POST /api/commits/create
 * Create a new commit for a file
 */
router.post('/create', async (req, res) => {
  try {
    const { projectId, fileId, userId, userName, code, message, previousCode } = req.body;

    // Detailed validation
    if (!projectId) {
      return res.status(400).json({ error: 'Missing projectId' });
    }
    if (!fileId) {
      return res.status(400).json({ error: 'Missing fileId' });
    }
    if (!userId) {
      return res.status(400).json({ error: 'Missing userId' });
    }
    if (!userName) {
      return res.status(400).json({ error: 'Missing userName' });
    }
    if (code === undefined || code === null) {
      return res.status(400).json({ error: 'Missing code' });
    }
    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Missing message' });
    }

    console.log('📝 Creating commit with:', { 
      projectId, 
      fileId, 
      userId, 
      userName, 
      message, 
      codeLength: code.length,
      codePreview: code.substring(0, 100)
    });

    const commit = await CommitManager.createCommit(
      projectId,
      fileId,
      userId,
      userName,
      code,
      message,
      previousCode || ''
    );

    console.log('✅ Commit created and file should be updated:', { 
      commitId: commit._id, 
      codeLength: code.length,
      fileId: fileId
    });

    // LOG ACTIVITY - Save to database immediately
    try {
      await Activity.logActivity({
        projectId,
        userId,
        userName,
        actionType: 'CODE_COMMITTED',
        description: `Committed code: "${message}"`,
        details: {
          fileId,
          fileName: fileId,
          commitId: commit._id,
          commitMessage: message,
        },
      });
    } catch (activityError) {
      console.error('Error logging commit activity:', activityError);
      // Don't fail the request if activity logging fails
    }

    res.status(201).json({
      success: true,
      commit,
      message: 'Commit created successfully',
    });
  } catch (error) {
    console.error('Error creating commit:', error);
    res.status(500).json({
      error: 'Failed to create commit',
      details: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    });
  }
});

/**
 * GET /api/commits/history/:fileId
 * Get commit history for a file
 */
router.get('/history/:fileId', async (req, res) => {
  try {
    const { fileId } = req.params;
    const { limit = 50 } = req.query;

    const commits = await CommitManager.getCommitHistory(fileId, parseInt(limit));

    res.json({
      success: true,
      commits,
      total: commits.length,
    });
  } catch (error) {
    console.error('Error fetching commit history:', error);
    res.status(500).json({
      error: 'Failed to fetch commit history',
      details: error.message,
    });
  }
});

/**
 * GET /api/commits/details/:commitId
 * Get specific commit details
 */
router.get('/details/:commitId', async (req, res) => {
  try {
    const { commitId } = req.params;

    const commit = await CommitManager.getCommitDetails(commitId);

    if (!commit) {
      return res.status(404).json({
        error: 'Commit not found',
      });
    }

    res.json({
      success: true,
      commit,
    });
  } catch (error) {
    console.error('Error fetching commit details:', error);
    res.status(500).json({
      error: 'Failed to fetch commit details',
      details: error.message,
    });
  }
});

/**
 * GET /api/commits/user/:projectId/:userId
 * Get all commits by a user in a project
 */
router.get('/user/:projectId/:userId', async (req, res) => {
  try {
    const { projectId, userId } = req.params;

    const commits = await CommitManager.getUserCommits(projectId, userId);

    res.json({
      success: true,
      commits,
      total: commits.length,
    });
  } catch (error) {
    console.error('Error fetching user commits:', error);
    res.status(500).json({
      error: 'Failed to fetch user commits',
      details: error.message,
    });
  }
});

/**
 * POST /api/commits/revert
 * Revert to a previous commit
 */
router.post('/revert', async (req, res) => {
  try {
    const { fileId, commitId, userId, userName } = req.body;

    if (!fileId || !commitId || !userId || !userName) {
      return res.status(400).json({
        error: 'Missing required fields',
      });
    }

    const revertCommit = await CommitManager.revertToCommit(fileId, commitId, userId, userName);

    res.status(201).json({
      success: true,
      commit: revertCommit,
      message: 'Reverted to previous commit',
    });
  } catch (error) {
    console.error('Error reverting commit:', error);
    res.status(500).json({
      error: 'Failed to revert commit',
      details: error.message,
    });
  }
});

/**
 * GET /api/commits/stats/:projectId
 * Get project-wide commit statistics
 */
router.get('/stats/:projectId', async (req, res) => {
  try {
    const { projectId } = req.params;

    const stats = await CommitManager.getProjectStats(projectId);

    res.json({
      success: true,
      stats,
    });
  } catch (error) {
    console.error('Error fetching commit stats:', error);
    res.status(500).json({
      error: 'Failed to fetch commit stats',
      details: error.message,
    });
  }
});

/**
 * POST /api/commits/compare
 * Compare two commits
 */
router.post('/compare', async (req, res) => {
  try {
    const { commitId1, commitId2 } = req.body;

    if (!commitId1 || !commitId2) {
      return res.status(400).json({
        error: 'Missing commit IDs',
      });
    }

    const diff = await CommitManager.compareCommits(commitId1, commitId2);

    res.json({
      success: true,
      diff,
    });
  } catch (error) {
    console.error('Error comparing commits:', error);
    res.status(500).json({
      error: 'Failed to compare commits',
      details: error.message,
    });
  }
});

module.exports = router;
