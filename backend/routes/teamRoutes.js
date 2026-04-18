const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { requireProjectRole } = require('../middleware/projectAccess');
const Project = require('../models/Project');
const Invitation = require('../models/Invitation');
const User = require('../models/User');

// Invite user to project
router.post('/:projectId/invite', authMiddleware, requireProjectRole('admin'), async (req, res) => {
  try {
    const { projectId } = req.params;
    const { email, role } = req.body;
    const userId = req.userId;

    if (!email || !role) {
      return res.status(400).json({ message: 'Email and role required' });
    }

    // Check if user is project owner
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.userId.toString() !== userId) {
      return res.status(403).json({ message: 'Only owner can invite members' });
    }

    // Check if user exists
    const invitedUser = await User.findOne({ email });
    if (!invitedUser) {
      return res.status(404).json({ message: 'User not found with that email' });
    }

    // Check if already a member
    if (project.members.some((m) => m.userId.toString() === invitedUser._id.toString())) {
      return res.status(400).json({ message: 'User is already a project member' });
    }

    // Create invitation
    const invitation = new Invitation({
      projectId,
      fromUserId: userId,
      toUserId: invitedUser._id,
      role: role,
      email: email,
      status: 'pending',
    });

    await invitation.save();

    res.json({
      success: true,
      message: `Invitation sent to ${email}`,
      invitation,
    });
  } catch (error) {
    console.error('Error inviting user:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get project members
router.get('/:projectId/members', authMiddleware, requireProjectRole('viewer'), async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId).populate('members.userId', 'username email role');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Get all members with their details
    const members = await Promise.all(
      project.members.map(async (member) => {
        const user = await User.findById(member.userId);
        return {
          _id: user._id,
          username: user.username,
          email: user.email,
          role: member.role || 'member',
        };
      })
    );

    res.json({ members });
  } catch (error) {
    console.error('Error fetching members:', error);
    res.status(500).json({ message: error.message });
  }
});

// Remove member from project
router.post('/:projectId/remove-member', authMiddleware, requireProjectRole('admin'), async (req, res) => {
  try {
    const { projectId } = req.params;
    const { userId } = req.body;
    const currentUserId = req.userId;

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Only owner can remove members
    if (project.userId.toString() !== currentUserId) {
      return res.status(403).json({ message: 'Only owner can remove members' });
    }

    // Cannot remove owner
    if (userId === project.userId.toString()) {
      return res.status(400).json({ message: 'Cannot remove project owner' });
    }

    // Remove member
    project.members = project.members.filter((m) => m.userId.toString() !== userId);
    await project.save();

    res.json({ success: true, message: 'Member removed' });
  } catch (error) {
    console.error('Error removing member:', error);
    res.status(500).json({ message: error.message });
  }
});

// Accept invitation
router.post('/invitations/:invitationId/accept', authMiddleware, async (req, res) => {
  try {
    const { invitationId } = req.params;
    const userId = req.userId;

    const invitation = await Invitation.findById(invitationId);
    if (!invitation) {
      return res.status(404).json({ message: 'Invitation not found' });
    }

    if (invitation.toUserId.toString() !== userId) {
      return res.status(403).json({ message: 'This invitation is not for you' });
    }

    // Add user to project
    const project = await Project.findById(invitation.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    project.members.push({
      userId: invitation.toUserId,
      role: invitation.role,
    });

    await project.save();

    // Update invitation status
    invitation.status = 'accepted';
    await invitation.save();

    res.json({ success: true, message: 'Invitation accepted' });
  } catch (error) {
    console.error('Error accepting invitation:', error);
    res.status(500).json({ message: error.message });
  }
});

// Decline invitation
router.post('/invitations/:invitationId/decline', authMiddleware, async (req, res) => {
  try {
    const { invitationId } = req.params;
    const userId = req.userId;

    const invitation = await Invitation.findById(invitationId);
    if (!invitation) {
      return res.status(404).json({ message: 'Invitation not found' });
    }

    if (invitation.toUserId.toString() !== userId) {
      return res.status(403).json({ message: 'This invitation is not for you' });
    }

    invitation.status = 'declined';
    await invitation.save();

    res.json({ success: true, message: 'Invitation declined' });
  } catch (error) {
    console.error('Error declining invitation:', error);
    res.status(500).json({ message: error.message });
  }
});

// ========== FILE MANAGEMENT ENDPOINTS ==========

// Get all files in a project
router.get('/:projectId/files', authMiddleware, requireProjectRole('viewer'), async (req, res) => {
  try {
    const { projectId } = req.params;
    const CodeFile = require('../models/CodeFile');

    const files = await CodeFile.find({ projectId }).sort({ createdAt: -1 });
    res.json({ success: true, files });
  } catch (error) {
    console.error('Error fetching files:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get file content (load specific file)
router.get('/:projectId/files/:fileId', authMiddleware, requireProjectRole('viewer'), async (req, res) => {
  try {
    const { projectId, fileId } = req.params;
    const CodeFile = require('../models/CodeFile');

    const file = await CodeFile.findOne({ _id: fileId, projectId });
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    res.json({ 
      success: true, 
      file: {
        _id: file._id,
        name: file.name,
        fileName: file.fileName,
        content: file.content || '',
        type: file.isFolder ? 'folder' : 'file',
        parentFolderId: file.parentFolderId,
      }
    });
  } catch (error) {
    console.error('Error fetching file content:', error);
    res.status(500).json({ message: error.message });
  }
});

// Create new file or folder
router.post('/:projectId/files', authMiddleware, requireProjectRole('editor'), async (req, res) => {
  try {
    const { projectId } = req.params;
    const { name, type, content = '', parentFolderId } = req.body;

    if (!name || !type) {
      return res.status(400).json({ message: 'Name and type are required' });
    }

    const CodeFile = require('../models/CodeFile');

    const newFile = new CodeFile({
      projectId,
      name,
      type, // 'file' or 'folder'
      content: type === 'file' ? content : '',
      parentFolderId: parentFolderId || null,
      fileName: name,
      createdBy: req.userId,
    });

    await newFile.save();

    res.status(201).json({ success: true, file: newFile });
  } catch (error) {
    console.error('Error creating file:', error);
    res.status(500).json({ message: error.message });
  }
});

// Update file (rename)
router.put('/:projectId/files/:fileId', authMiddleware, requireProjectRole('editor'), async (req, res) => {
  try {
    const { fileId } = req.params;
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Name is required' });
    }

    const CodeFile = require('../models/CodeFile');

    const updatedFile = await CodeFile.findByIdAndUpdate(
      fileId,
      { 
        name, 
        fileName: name 
      },
      { new: true }
    );

    if (!updatedFile) {
      return res.status(404).json({ message: 'File not found' });
    }

    res.json({ success: true, file: updatedFile });
  } catch (error) {
    console.error('Error updating file:', error);
    res.status(500).json({ message: error.message });
  }
});

// Update file content
router.put('/:projectId/files/:fileId/content', authMiddleware, requireProjectRole('editor'), async (req, res) => {
  try {
    const { fileId } = req.params;
    const { content = '' } = req.body;

    const CodeFile = require('../models/CodeFile');

    const updatedFile = await CodeFile.findByIdAndUpdate(
      fileId,
      {
        content,
        fileSize: Buffer.byteLength(content, 'utf8'),
      },
      { new: true }
    );

    if (!updatedFile) {
      return res.status(404).json({ message: 'File not found' });
    }

    res.json({ success: true, file: updatedFile });
  } catch (error) {
    console.error('Error updating file content:', error);
    res.status(500).json({ message: error.message });
  }
});

// Delete file
router.delete('/:projectId/files/:fileId', authMiddleware, requireProjectRole('editor'), async (req, res) => {
  try {
    const { fileId } = req.params;
    const CodeFile = require('../models/CodeFile');

    const file = await CodeFile.findByIdAndDelete(fileId);

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    res.json({ success: true, message: 'File deleted' });
  } catch (error) {
    console.error('Error deleting file:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
