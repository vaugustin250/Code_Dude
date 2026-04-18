/**
 * Analytics Routes
 */

const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const authMiddleware = require('../middleware/authMiddleware');
const { requirePermission } = require('../middleware/rbac');

// All routes require authentication
router.use(authMiddleware);

/**
 * @route   GET /api/analytics/:projectId
 * @desc    Get project analytics dashboard
 * @access  Private
 */
router.get(
  '/:projectId',
  requirePermission('view_analytics'),
  analyticsController.getProjectAnalytics
);

/**
 * @route   GET /api/analytics/:projectId/leaderboard
 * @desc    Get contributor leaderboard
 * @access  Private
 */
router.get(
  '/:projectId/leaderboard',
  requirePermission('view_analytics'),
  analyticsController.getContributorLeaderboard
);

/**
 * @route   GET /api/analytics/:projectId/timeline
 * @desc    Get activity timeline
 * @access  Private
 */
router.get(
  '/:projectId/timeline',
  requirePermission('view_analytics'),
  analyticsController.getActivityTimeline
);

/**
 * @route   GET /api/analytics/:projectId/languages
 * @desc    Get language distribution
 * @access  Private
 */
router.get(
  '/:projectId/languages',
  requirePermission('view_analytics'),
  analyticsController.getLanguageDistribution
);

/**
 * @route   GET /api/analytics/:projectId/user/:userId
 * @desc    Get user statistics
 * @access  Private
 */
router.get(
  '/:projectId/user/:userId',
  requirePermission('view_analytics'),
  analyticsController.getUserStats
);

/**
 * @route   POST /api/analytics/:projectId/refresh
 * @desc    Refresh analytics
 * @access  Private (Owner only)
 */
router.post(
  '/:projectId/refresh',
  requirePermission('manage_settings'),
  analyticsController.refreshAnalytics
);

module.exports = router;
