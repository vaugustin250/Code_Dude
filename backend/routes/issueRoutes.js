const express = require('express');
const router = express.Router();
const issueController = require('../controllers/issueController');
const authMiddleware = require('../middleware/authMiddleware');

// All routes require authentication
router.use(authMiddleware);

// Create issue
router.post('/:projectId/issues', issueController.createIssue);

// List issues
router.get('/:projectId/issues', issueController.listIssues);

// Get issue details
router.get('/:projectId/issues/:issueId', issueController.getIssue);

// Update issue
router.put('/:projectId/issues/:issueId', issueController.updateIssue);

// Add comment to issue
router.post('/:projectId/issues/:issueId/comments', issueController.addComment);

// Link commit to issue
router.post('/:projectId/issues/:issueId/commits', issueController.linkCommit);

// Delete issue
router.delete('/:projectId/issues/:issueId', issueController.deleteIssue);

// Get issue statistics
router.get('/:projectId/issues-stats', issueController.getIssueStats);

module.exports = router;
