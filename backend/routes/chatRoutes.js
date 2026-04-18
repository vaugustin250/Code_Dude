const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireProjectRole } = require('../middleware/projectAccess');

// Debug route - check all invitations in database (REMOVE IN PRODUCTION)
router.get('/debug/all-invitations', async (req, res) => {
  try {
    const Invitation = require('../models/Invitation');
    const invitations = await Invitation.find({}).populate('projectId', 'name');
    console.log('📋 All invitations in DB:', invitations.length);
    invitations.forEach(inv => {
      console.log(`  - Email: ${inv.email}, Status: ${inv.status}, Project: ${inv.projectId?.name}`);
    });
    res.status(200).json({ 
      count: invitations.length,
      invitations: invitations.map(inv => ({
        id: inv._id,
        email: inv.email,
        status: inv.status,
        project: inv.projectId?.name,
        role: inv.role,
      }))
    });
  } catch (error) {
    res.status(500).json({ message: 'Error', error: error.message });
  }
});

// Protected routes - all require authentication
router.use(authMiddleware);

// Message routes
router.post('/send', requireProjectRole('viewer'), chatController.sendMessage);
router.get('/messages/:projectId', requireProjectRole('viewer'), chatController.getMessages);
router.delete('/message/:messageId', chatController.deleteMessage);

// Project routes
router.post('/project', chatController.createProject);
router.get('/templates', chatController.getProjectTemplates);
router.get('/projects', chatController.getUserProjects);
router.get('/project/:projectId', chatController.getProject);
router.put('/project/:projectId', requireProjectRole('owner'), chatController.updateProject);
router.delete('/project/:projectId', requireProjectRole('owner'), chatController.deleteProject);

// Team member routes
router.post('/project/:projectId/members/invite', requireProjectRole('admin'), chatController.inviteMember);
router.get('/project/:projectId/members', requireProjectRole('viewer'), chatController.getProjectMembers);
router.delete('/project/:projectId/members/:memberId', requireProjectRole('admin'), chatController.removeMember);
router.put('/project/:projectId/members/:memberId/role', requireProjectRole('admin'), chatController.updateMemberRole);

// Invitation routes
router.get('/invitations', chatController.getMyInvitations);
router.post('/invitation/:invitationId/accept', chatController.acceptInvitation);
router.post('/invitation/:invitationId/reject', chatController.rejectInvitation);
router.get('/project/:projectId/sent-invitations', requireProjectRole('admin'), chatController.getSentInvitations);
router.delete('/invitation/:invitationId/revoke', requireProjectRole('admin', { allowMissingProjectId: true }), chatController.revokeInvitation);

// File upload routes
router.post('/project/:projectId/upload', requireProjectRole('editor'), chatController.uploadFile);
router.get('/project/:projectId/files', requireProjectRole('viewer'), chatController.getProjectFiles);
router.get('/project/:projectId/file/:fileId', requireProjectRole('viewer'), chatController.getFileContent);
router.delete('/project/:projectId/files/:fileId', requireProjectRole('editor'), chatController.deleteFile);

module.exports = router;
