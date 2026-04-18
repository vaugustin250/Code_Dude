const express = require('express');
const router = express.Router();
const activityController = require('../controllers/activityController');
const auth = require('../middleware/authMiddleware');

// All routes require authentication
router.use(auth);

// ============ GET ACTIVITIES ============

// Get project activity timeline
router.get('/project/:projectId', activityController.getProjectTimeline);

// Get recent activities (last 20)
router.get('/project/:projectId/recent', activityController.getRecentActivities);

// Get activities by type (commits, PRs, etc.)
router.get('/project/:projectId/type/:actionType', activityController.getActivitiesByType);

// Get user's activities
router.get('/user/:userId', activityController.getUserActivities);

// Get activities by date range
router.get('/project/:projectId/range', activityController.getActivitiesByDateRange);

// Get activity statistics
router.get('/project/:projectId/stats', activityController.getActivityStats);

// Get activity summary
router.get('/project/:projectId/summary', activityController.getActivitySummary);

// Export activities (CSV/JSON)
router.get('/project/:projectId/export', activityController.exportActivities);

module.exports = router;
