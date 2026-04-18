const express = require('express');
const router = express.Router();
const teamChatController = require('../controllers/teamChatController');
const authMiddleware = require('../middleware/authMiddleware');

// All routes require authentication
router.use(authMiddleware);

// Send team message
router.post('/project/:projectId/message', teamChatController.sendTeamMessage);

// Get all team messages for a project
router.get('/project/:projectId/messages', teamChatController.getTeamMessages);

// Get team messages with pagination
router.get('/project/:projectId/messages/paginated', teamChatController.getTeamMessagesPaginated);

// Delete team message
router.delete('/project/:projectId/message/:messageId', teamChatController.deleteTeamMessage);

// Edit team message
router.put('/project/:projectId/message/:messageId', teamChatController.editTeamMessage);

// Get unread message count
router.get('/project/:projectId/unread-count', teamChatController.getUnreadCount);

module.exports = router;
