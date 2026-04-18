const Message = require('../models/Message');
const Project = require('../models/Project');
const User = require('../models/User');
const Invitation = require('../models/Invitation');
const CodeFile = require('../models/CodeFile');
const deepseekClient = require('../utils/deepseekClient');
const { readProjectFiles } = require('../utils/fileReader');
const activityController = require('./activityController');
const { templates } = require('../config/projectTemplates');

// Helper function to check if user can access project (owner or member)
const canUserAccessProject = (project, userId) => {
  const isOwner = project.userId.toString() === userId;
  const isMember = project.members.some(m => m.userId.toString() === userId);
  return isOwner || isMember;
};

exports.sendMessage = async (req, res) => {
  try {
    const { projectId, message, codeSnippet } = req.body;
    const userId = req.userId;

    console.log('📨 sendMessage called:', { projectId, userId, messageLength: message?.length });

    // Validate inputs
    if (!projectId || !message) {
      return res.status(400).json({ message: 'projectId and message are required' });
    }

    // Validate project access
    const project = await Project.findById(projectId);
    if (!project) {
      console.log('❌ Project not found:', projectId);
      return res.status(404).json({ message: 'Project not found' });
    }
    
    if (!canUserAccessProject(project, userId)) {
      console.log('❌ Unauthorized: User cannot access this project');
      return res.status(403).json({ message: 'Unauthorized' });
    }

    console.log('✅ Project validated');

    // Save user message
    const userMessage = new Message({
      projectId,
      userId,
      sender: 'user',
      content: message,
      codeSnippet: codeSnippet || null,
    });
    await userMessage.save();

    console.log('✅ User message saved:', userMessage._id);

    // Get conversation history
    const conversationHistory = await Message.find({ projectId })
      .limit(10)
      .sort({ createdAt: -1 })
      .lean();

    const history = conversationHistory.reverse().map((msg) => ({
      role: msg.sender === 'user' ? 'user' : 'assistant',
      content: msg.content,
    }));

    console.log('📝 Conversation history retrieved:', history.length, 'messages');

    // Get project files content for AI analysis (project files + CodeFile entries)
    const codeFiles = await CodeFile.find({ projectId, isFolder: false }).lean();
    const combinedFiles = [...(project.files || []), ...(codeFiles || [])];
    const fileContents = await readProjectFiles(combinedFiles, { includeLineNumbers: true });
    
    let filesContext = 'No files';
    if (fileContents.length > 0) {
      filesContext = fileContents.map(f => 
        `📄 ${f.fileName} (${f.language}):\n${'```' + f.language}\n${f.content}\n${'```'}`
      ).join('\n\n');
    }
    
    console.log(`📁 Project has ${project.files?.length || 0} files, read ${fileContents.length} file(s)`);

    try {
      // Get AI response with file content context
      console.log('🤖 Calling DeepSeek AI...');
      const aiResponse = await deepseekClient.chat(
        message,
        history,
        {
          projectName: project.name,
          language: project.language,
          fileContents: filesContext,
          fileCount: fileContents.length,
        },
        { citations: true }
      );
      console.log('✅ AI response received, length:', aiResponse?.length);

      // Save AI message
      const aiMessage = new Message({
        projectId,
        userId,
        sender: 'ai',
        content: aiResponse,
      });
      await aiMessage.save();

      console.log('✅ AI message saved:', aiMessage._id);

      // Update user stats
      await User.findByIdAndUpdate(userId, {
        $inc: { totalMessages: 2, totalRequests: 1 },
      });

      res.status(200).json({
        userMessage: userMessage,
        aiMessage: aiMessage,
      });
    } catch (aiError) {
      console.error('❌ AI Error:', aiError.message);
      console.error('Full AI error:', aiError);
      res.status(500).json({ message: 'Failed to get AI response', error: aiError.message });
    }
  } catch (error) {
    console.error('❌ Server error:', error.message);
    console.error('Full error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const { projectId } = req.params;
    const userId = req.userId;

    // Validate project access
    const project = await Project.findById(projectId);
    if (!project || !canUserAccessProject(project, userId)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const messages = await Message.find({ projectId })
      .sort({ createdAt: 1 })
      .lean();

    res.status(200).json({ messages });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.userId;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    // Verify ownership
    if (message.userId.toString() !== userId && message.sender !== 'ai') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    await Message.findByIdAndDelete(messageId);
    res.status(200).json({ message: 'Message deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.createProject = async (req, res) => {
  try {
    const { name, description, language, templateId } = req.body;
    const userId = req.userId;

    const selectedTemplate = templateId ? templates.find(t => t.id === templateId) : null;
    const projectName = name || selectedTemplate?.name;

    if (!projectName) {
      return res.status(400).json({ message: 'Project name is required' });
    }

    const project = new Project({
      userId,
      name: projectName,
      description,
      language: selectedTemplate?.language || language,
    });

    if (selectedTemplate?.files?.length) {
      project.files = selectedTemplate.files.map((file) => ({
        fileName: file.fileName,
        fileSize: file.content?.length || 0,
        fileType: 'text/plain',
        content: file.content || '',
        uploadedBy: userId,
      }));
      project.tags = selectedTemplate.tags || [];
    }

    await project.save();

    try {
      const inviterUser = await User.findById(invitation.invitedBy);
      const inviterName = inviterUser?.username || inviterUser?.email || 'Unknown';
      const memberName = user?.username || user?.email || 'Unknown';
      await activityController.logTeamMemberAdded(project._id, invitation.invitedBy, inviterName, userId, memberName, invitation.role);
    } catch (logError) {
      console.warn('⚠️ Could not log member addition:', logError.message);
    }

    try {
      const user = await User.findById(userId);
      const userName = user?.username || user?.email || 'Unknown';
      await activityController.logProjectCreated(project._id, userId, userName, project.name);
    } catch (logError) {
      console.warn('⚠️ Could not log project creation:', logError.message);
    }

    res.status(201).json({
      message: 'Project created',
      project,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getProjectTemplates = async (req, res) => {
  try {
    res.status(200).json({ templates });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load templates', error: error.message });
  }
};

exports.getUserProjects = async (req, res) => {
  try {
    const userId = req.userId;

    // Get projects where user is owner OR a member
    const projects = await Project.find({
      $or: [
        { userId }, // Projects owned by user
        { 'members.userId': userId } // Projects where user is a member
      ]
    }).sort({ createdAt: -1 }).lean();

    console.log(`📁 Found ${projects.length} projects for user ${userId}`);

    res.status(200).json({ projects });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const userId = req.userId;

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is owner or member
    const isOwner = project.userId.toString() === userId;
    const isMember = project.members.some(m => m.userId.toString() === userId);
    
    if (!isOwner && !isMember) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    res.status(200).json({ project });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { name, description, language, notes } = req.body;
    const userId = req.userId;

    const project = await Project.findById(projectId);
    if (!project || project.userId.toString() !== userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    if (name) project.name = name;
    if (description) project.description = description;
    if (language) project.language = language;
    if (notes) project.notes = notes;

    await project.save();

    try {
      const user = await User.findById(userId);
      const userName = user?.username || user?.email || 'Unknown';
      await activityController.logProjectUpdated(project._id, userId, userName, project.name);
    } catch (logError) {
      console.warn('⚠️ Could not log project update:', logError.message);
    }

    res.status(200).json({ message: 'Project updated', project });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const userId = req.userId;

    const project = await Project.findById(projectId);
    if (!project || project.userId.toString() !== userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    try {
      const user = await User.findById(userId);
      const userName = user?.username || user?.email || 'Unknown';
      await activityController.logProjectDeleted(project._id, userId, userName, project.name);
    } catch (logError) {
      console.warn('⚠️ Could not log project deletion:', logError.message);
    }

    await Project.findByIdAndDelete(projectId);
    await Message.deleteMany({ projectId });

    res.status(200).json({ message: 'Project deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ===== TEAM MEMBER MANAGEMENT =====

exports.inviteMember = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { email, role } = req.body;
    const userId = req.userId;

    console.log('📧 Inviting member:', email, 'to project:', projectId, 'with role:', role);

    // Validate email
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      console.log('❌ Invalid email:', email);
      return res.status(400).json({ message: 'Invalid email address' });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      console.log('❌ Project not found:', projectId);
      return res.status(404).json({ message: 'Project not found' });
    }
    
    const isOwner = project.userId.toString() === userId;
    const isAdmin = project.members.some(m => m.userId.toString() === userId && m.role === 'admin');

    if (!isOwner && !isAdmin) {
      console.log('❌ Only project owner or admin can invite members');
      return res.status(403).json({ message: 'Only project owner or admin can invite members' });
    }

    const invitedUser = await User.findOne({ email: email.toLowerCase() });
    console.log('👤 Invited user found:', invitedUser ? invitedUser.email : 'Not found (will be invited anyway)');
    
    // Check if already a member
    if (invitedUser) {
      const existingMember = project.members.find(m => m.userId.toString() === invitedUser._id.toString());
      if (existingMember) {
        console.log('❌ User is already a member');
        return res.status(400).json({ message: 'User is already a member' });
      }
    }

    // Check if invitation already exists and pending
    const existingInvitation = await Invitation.findOne({
      projectId,
      email: email.toLowerCase(),
      status: 'pending',
    });

    if (existingInvitation) {
      console.log('❌ Invitation already sent to this email');
      return res.status(400).json({ message: 'Invitation already sent to this email' });
    }

    // Create invitation
    const crypto = require('crypto');
    const invitationToken = crypto.randomBytes(32).toString('hex');
    const inviter = await User.findById(userId);
    
    const invitation = new Invitation({
      projectId,
      projectName: project.name,
      invitedBy: userId,
      invitedByName: inviter?.name || 'Unknown',
      email: email.toLowerCase(),
      userId: invitedUser?._id || null,
      role: role || 'editor',
      invitationToken,
    });

    await invitation.save();

    // Send invitation email
    const emailService = require('../utils/emailService');
    await emailService.sendInvitationEmail({
      toEmail: email.toLowerCase(),
      projectName: project.name,
      inviterName: inviter?.name || 'A team member',
      role: role || 'editor',
      appUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
    });

    // Broadcast via Socket.io to project members
    const io = req.app.get('io');
    if (io) {
      io.to(`project-management-${projectId}`).emit('invitation-sent', {
        email: email.toLowerCase(),
        role: role || 'editor',
        projectName: project.name,
        invitedBy: inviter?.name || 'Unknown',
        projectId: projectId,
        timestamp: new Date(),
      });
    }

    console.log(`✅ Invitation sent to ${email} for project ${project.name}`);

    res.status(200).json({
      message: 'Invitation sent successfully',
      invitation: {
        id: invitation._id,
        email: invitation.email,
        role: invitation.role,
        projectId: projectId,
        status: invitation.status,
        invitedBy: inviter?.name,
        createdAt: invitation.createdAt,
      },
    });
  } catch (error) {
    console.error('❌ Error in inviteMember:', error.message);
    console.error('Stack:', error.stack);
    res.status(500).json({ message: 'Server error: ' + error.message, error: error.message });
  }
};

exports.getProjectMembers = async (req, res) => {
  try {
    const { projectId } = req.params;
    const userId = req.userId;

    const project = await Project.findById(projectId).populate('members.userId', 'name email');
    if (!project || !canUserAccessProject(project, userId)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    res.status(200).json({ members: project.members });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.removeMember = async (req, res) => {
  try {
    const { projectId, memberId } = req.params;
    const userId = req.userId;

    const project = await Project.findById(projectId);
    const isOwner = project.userId.toString() === userId;
    const isAdmin = project.members.some(m => m.userId.toString() === userId && m.role === 'admin');

    if (!project || (!isOwner && !isAdmin)) {
      return res.status(403).json({ message: 'Only project owner or admin can remove members' });
    }

    project.members = project.members.filter(m => m._id.toString() !== memberId);
    await project.save();

    try {
      const user = await User.findById(userId);
      const userName = user?.username || user?.email || 'Unknown';
      const removedMember = await User.findById(memberId);
      const removedName = removedMember?.username || removedMember?.email || 'Unknown';
      await activityController.logTeamMemberRemoved(project._id, userId, userName, memberId, removedName);
    } catch (logError) {
      console.warn('⚠️ Could not log member removal:', logError.message);
    }

    res.status(200).json({ message: 'Member removed', project });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateMemberRole = async (req, res) => {
  try {
    const { projectId, memberId } = req.params;
    const { role } = req.body;
    const userId = req.userId;

    if (!['admin', 'editor', 'viewer'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const requesterIsOwner = project.userId.toString() === userId;
    const requesterIsAdmin = project.members.some(
      (m) => m.userId.toString() === userId && m.role === 'admin'
    );

    if (!requesterIsOwner && !requesterIsAdmin) {
      return res.status(403).json({ message: 'Only owner or admin can change roles' });
    }

    const member = project.members.id(memberId);
    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }

    const oldRole = member.role || 'viewer';
    member.role = role;
    await project.save();

    try {
      const user = await User.findById(userId);
      const userName = user?.username || user?.email || 'Unknown';
      const memberUser = await User.findById(member.userId);
      const memberName = memberUser?.username || memberUser?.email || 'Unknown';
      await activityController.logTeamRoleChanged(project._id, userId, userName, member.userId, memberName, oldRole, role);
    } catch (logError) {
      console.warn('⚠️ Could not log role change:', logError.message);
    }

    res.status(200).json({ message: 'Member role updated', member });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get pending invitations for current user
exports.getMyInvitations = async (req, res) => {
  try {
    const userId = req.userId;
    console.log('🔍 Getting invitations for user:', userId);
    
    const user = await User.findById(userId);
    console.log('👤 User found:', user?.email);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const invitations = await Invitation.find({
      email: user.email,
      status: 'pending',
    }).populate({
      path: 'projectId',
      select: 'name language description'
    });
    
    console.log('📬 Found invitations:', invitations.length);
    invitations.forEach(inv => {
      console.log(`  - Project: ${inv.projectId?.name || inv.projectName}, Role: ${inv.role}`);
    });

    res.status(200).json({ invitations });
  } catch (error) {
    console.error('❌ Error in getMyInvitations:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Accept invitation
exports.acceptInvitation = async (req, res) => {
  try {
    const { invitationId } = req.params;
    const userId = req.userId;
    
    console.log('✅ Accepting invitation:', invitationId, 'for user:', userId);

    const invitation = await Invitation.findById(invitationId);
    if (!invitation) {
      console.log('❌ Invitation not found:', invitationId);
      return res.status(404).json({ message: 'Invitation not found' });
    }

    if (invitation.status !== 'pending') {
      console.log('❌ Invitation not pending:', invitation.status);
      return res.status(400).json({ message: 'Invitation is no longer pending' });
    }

    // Verify user email matches invitation email
    const user = await User.findById(userId);
    console.log('👤 User email:', user?.email, 'Invitation email:', invitation.email);
    
    if (user.email !== invitation.email) {
      console.log('❌ Email mismatch');
      return res.status(403).json({ message: 'This invitation is not for you' });
    }

    // Add user to project members
    const project = await Project.findById(invitation.projectId);
    if (!project) {
      console.log('❌ Project not found:', invitation.projectId);
      return res.status(404).json({ message: 'Project not found' });
    }
    
    console.log('📝 Adding user to project members');
    project.members.push({
      userId: userId,
      role: invitation.role,
    });

    await project.save();

    // Mark invitation as accepted
    invitation.status = 'accepted';
    invitation.userId = userId;
    await invitation.save();

    // Send acceptance notification email to inviter
    const emailService = require('../utils/emailService');
    const inviter = await User.findById(invitation.invitedBy);
    if (inviter) {
      await emailService.sendInvitationAcceptedEmail({
        toEmail: inviter.email,
        inviteeName: user.name,
        projectName: project.name,
        appUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
      });
    }

    // Broadcast via Socket.io
    const io = req.app.get('io');
    if (io) {
      // Notify all project members
      io.to(`project-management-${project._id}`).emit('invitation-accepted', {
        userName: user.name,
        userEmail: user.email,
        role: invitation.role,
        projectName: project.name,
        timestamp: new Date(),
      });

      // Notify the inviter specifically
      if (inviter) {
        io.to(`user-${invitation.invitedBy}`).emit('invitation-accepted-notification', {
          userName: user.name,
          projectName: project.name,
          message: `${user.name} accepted your invitation to ${project.name}`,
        });
      }

      // Notify the user that they joined the team
      io.to(`user-${userId}`).emit('team-member-joined', {
        userId: userId,
        userName: user.name,
        email: user.email,
        role: invitation.role,
        projectName: project.name,
      });
    }

    console.log(`✨ User ${user.email} accepted invitation for ${project.name}`);

    res.status(200).json({
      message: 'Invitation accepted',
      project: {
        id: project._id,
        name: project.name,
        role: invitation.role,
      },
    });
  } catch (error) {
    console.error('❌ Error in acceptInvitation:', error.message);
    console.error('Full error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Reject invitation
exports.rejectInvitation = async (req, res) => {
  try {
    const { invitationId } = req.params;
    const userId = req.userId;

    const invitation = await Invitation.findById(invitationId);
    if (!invitation) {
      return res.status(404).json({ message: 'Invitation not found' });
    }

    // Verify user email matches invitation email
    const user = await User.findById(userId);
    if (user.email !== invitation.email) {
      return res.status(403).json({ message: 'This invitation is not for you' });
    }

    // Mark invitation as rejected
    invitation.status = 'rejected';
    await invitation.save();

    // Broadcast via Socket.io to inviter
    const io = req.app.get('io');
    if (io) {
      const inviter = await User.findById(invitation.invitedBy);
      if (inviter) {
        io.to(`user-${invitation.invitedBy}`).emit('invitation-rejected-notification', {
          userEmail: user.email,
          projectName: invitation.projectName,
          message: `${user.email} declined your invitation to ${invitation.projectName}`,
        });
      }
    }

    console.log(`❌ User ${user.email} rejected invitation`);

    res.status(200).json({ message: 'Invitation rejected' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get pending invitations sent by current user (for project owners)
exports.getSentInvitations = async (req, res) => {
  try {
    const userId = req.userId;
    const { projectId } = req.params;
    
    console.log('📨 Getting sent invitations for project:', projectId);

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.userId.toString() !== userId) {
      return res.status(403).json({ message: 'Only project owner can view sent invitations' });
    }

    const invitations = await Invitation.find({
      projectId,
    }).sort({ createdAt: -1 });

    const formattedInvitations = invitations.map(inv => ({
      id: inv._id,
      email: inv.email,
      role: inv.role,
      status: inv.status,
      invitedBy: inv.invitedByName,
      createdAt: inv.createdAt,
      acceptedAt: inv.status === 'accepted' ? inv.updatedAt : null,
    }));

    res.status(200).json({
      invitations: formattedInvitations,
      total: invitations.length,
      pending: invitations.filter(i => i.status === 'pending').length,
      accepted: invitations.filter(i => i.status === 'accepted').length,
      rejected: invitations.filter(i => i.status === 'rejected').length,
    });
  } catch (error) {
    console.error('❌ Error in getSentInvitations:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Cancel/revoke a pending invitation
exports.revokeInvitation = async (req, res) => {
  try {
    const { invitationId } = req.params;
    const userId = req.userId;

    const invitation = await Invitation.findById(invitationId);
    if (!invitation) {
      return res.status(404).json({ message: 'Invitation not found' });
    }

    const project = await Project.findById(invitation.projectId);
    if (!project || project.userId.toString() !== userId) {
      return res.status(403).json({ message: 'Only project owner can revoke invitations' });
    }

    if (invitation.status !== 'pending') {
      return res.status(400).json({ message: 'Can only revoke pending invitations' });
    }

    invitation.status = 'revoked';
    await invitation.save();

    // Broadcast via Socket.io
    const io = req.app.get('io');
    if (io) {
      io.to(`project-management-${project._id}`).emit('invitation-revoked', {
        email: invitation.email,
        projectName: project.name,
        revokedBy: (await User.findById(userId))?.name || 'Owner',
        timestamp: new Date(),
      });
    }

    console.log(`🔄 Revoked invitation for ${invitation.email}`);

    res.status(200).json({
      message: 'Invitation revoked',
      invitation: {
        id: invitation._id,
        email: invitation.email,
        status: 'revoked',
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ===== FILE MANAGEMENT =====

exports.uploadFile = async (req, res) => {
  try {
    const { projectId } = req.params;
    const userId = req.userId;
    const parentFolderId = req.body?.parentFolderId || req.fields?.parentFolderId || null;

    console.log('📤 uploadFile called for project:', projectId, 'parentFolder:', parentFolderId);

    if (!req.files || Object.keys(req.files).length === 0) {
      console.log('❌ No files uploaded');
      return res.status(400).json({ message: 'No files uploaded' });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      console.log('❌ Project not found:', projectId);
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is owner or member
    if (!canUserAccessProject(project, userId)) {
      console.log('❌ Unauthorized to upload');
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const uploadedFile = req.files.file;
    const fileName = uploadedFile.name;
    const fileSize = uploadedFile.size;
    const fileType = uploadedFile.mimetype;
    const timestamp = Date.now();
    const safeFileName = `${projectId}_${timestamp}_${fileName}`;

    // Save file to uploads folder
    const uploadPath = `${__dirname}/../uploads/${safeFileName}`;
    
    console.log(`💾 Saving file to: ${uploadPath}`);
    await uploadedFile.mv(uploadPath);

    let savedFile;

    if (parentFolderId) {
      // Save to CodeFile model for folder uploads
      let CodeFile;
      try {
        CodeFile = require('../models/CodeFile');
        
        // Read file content for text files
        let fileContent = '';
        const fs = require('fs');
        const isTextFile = (mimeType) => {
          const textTypes = ['text/', 'application/json', 'application/javascript', 'application/xml'];
          return textTypes.some(t => mimeType.includes(t));
        };
        
        if (isTextFile(fileType)) {
          try {
            fileContent = fs.readFileSync(uploadPath, 'utf-8');
            console.log(`✅ Read file content: ${fileContent.length} bytes`);
          } catch (readErr) {
            console.warn(`⚠️ Could not read file content: ${readErr.message}`);
          }
        }
        
        const codeFile = await CodeFile.create({
          projectId,
          fileName,
          name: fileName,
          content: fileContent,  // SAVE ACTUAL FILE CONTENT
          isFolder: false,
          parentFolderId,
          fileType,
          fileSize,
          uploadedBy: userId,
        });
        console.log(`✅ File saved to folder ${parentFolderId}: ${fileName}`);
        savedFile = codeFile;
      } catch (err) {
        console.error('❌ Could not save to CodeFile model:', err.message);
        throw err;
      }
    } else {
      // Save to project.files for root-level uploads
      // Read file content for text files
      let fileContent = '';
      const fs = require('fs');
      const isTextFile = (mimeType) => {
        const textTypes = ['text/', 'application/json', 'application/javascript', 'application/xml'];
        return textTypes.some(t => mimeType.includes(t));
      };
      
      if (isTextFile(fileType)) {
        try {
          fileContent = fs.readFileSync(uploadPath, 'utf-8');
          console.log(`✅ Read root-level file content: ${fileContent.length} bytes`);
        } catch (readErr) {
          console.warn(`⚠️ Could not read file content: ${readErr.message}`);
        }
      }
      
      const newFile = {
        fileName,
        fileSize,
        fileType,
        fileUrl: `/uploads/${safeFileName}`,
        content: fileContent,  // SAVE FILE CONTENT
        uploadedBy: userId,
      };
      project.files.push(newFile);
      await project.save();
      savedFile = project.files[project.files.length - 1];
      console.log(`✅ File saved to project root with content: ${fileName}`);
    }

    // Log activity
    try {
      const user = await User.findById(userId);
      const userName = user?.name || 'Unknown';
      await activityController.logFileUploaded(projectId, userId, userName, fileName, savedFile._id);
    } catch (err) {
      console.warn('⚠️ Could not log file upload activity:', err.message);
    }

    console.log(`✅ File uploaded successfully: ${fileName}`);
    res.status(200).json({ 
      message: 'File uploaded successfully', 
      file: savedFile
    });
  } catch (error) {
    console.error('❌ File upload error:', error.message);
    res.status(500).json({ message: 'File upload failed: ' + error.message, error: error.message });
  }
};

exports.getProjectFiles = async (req, res) => {
  try {
    const { projectId } = req.params;
    const userId = req.userId;

    console.log('📁 getProjectFiles called for project:', projectId);

    const project = await Project.findById(projectId).populate('files.uploadedBy', 'name email');
    if (!project) {
      console.error('❌ Project not found:', projectId);
      return res.status(404).json({ message: 'Project not found' });
    }

    if (!canUserAccessProject(project, userId)) {
      console.error('❌ Unauthorized access to project:', projectId);
      return res.status(403).json({ message: 'Unauthorized' });
    }

    // Also fetch folders and files from CodeFile model
    let CodeFile;
    try {
      CodeFile = require('../models/CodeFile');
    } catch (err) {
      console.warn('⚠️ CodeFile model not available');
    }

    let codeFileItems = [];
    if (CodeFile) {
      try {
        // Fetch ALL CodeFile items (folders and files)
        codeFileItems = await CodeFile.find({ projectId });
        console.log(`✅ Found ${codeFileItems.length} items in CodeFile`);
        codeFileItems.forEach(item => {
          console.log(`  - ${item.isFolder ? '📁' : '📄'} ${item.name} (parentFolderId: ${item.parentFolderId || 'none'})`);
        });
      } catch (err) {
        console.warn('⚠️ Error fetching CodeFile items:', err.message);
      }
    }

    // Combine project files and CodeFile items
    const allFiles = [...project.files, ...codeFileItems];

    console.log(`✅ Total: ${allFiles.length} items (${project.files.length} project files + ${codeFileItems.length} CodeFile items)`);

    res.status(200).json({ files: allFiles });
  } catch (error) {
    console.error('❌ Error in getProjectFiles:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteFile = async (req, res) => {
  try {
    const { projectId, fileId } = req.params;
    const userId = req.userId;

    const project = await Project.findById(projectId);
    if (!project || !canUserAccessProject(project, userId)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    let fileName = 'Unknown';
    let fileDeleted = false;

    // First, check if it's a root-level file in project.files
    const deletedFile = project.files.find(f => f._id.toString() === fileId);
    if (deletedFile) {
      fileName = deletedFile.fileName || 'Unknown';
      project.files = project.files.filter(f => f._id.toString() !== fileId);
      await project.save();
      fileDeleted = true;
    } else {
      // If not found, try to delete from CodeFile model (files in folders)
      let CodeFile;
      try {
        CodeFile = require('../models/CodeFile');
        const codeFile = await CodeFile.findById(fileId);
        if (codeFile && codeFile.projectId.toString() === projectId) {
          fileName = codeFile.fileName || codeFile.name || 'Unknown';
          await CodeFile.findByIdAndDelete(fileId);
          fileDeleted = true;
        }
      } catch (err) {
        console.error('Error checking CodeFile:', err.message);
      }
    }

    if (!fileDeleted) {
      return res.status(404).json({ message: 'File not found' });
    }

    // Log activity
    try {
      const user = await User.findById(userId);
      const userName = user?.name || 'Unknown';
      await activityController.logFileDeleted(projectId, userId, userName, fileName, fileId);
    } catch (err) {
      console.warn('⚠️ Could not log file delete activity:', err.message);
    }

    res.status(200).json({ message: 'File deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get file content for code editor
exports.getFileContent = async (req, res) => {
  try {
    const { projectId, fileId } = req.params;
    const userId = req.userId;
    const fs = require('fs');
    const path = require('path');

    console.log('📄 getFileContent called with projectId:', projectId, 'fileId:', fileId);

    // Verify project access
    const project = await Project.findById(projectId);
    if (!project) {
      console.error('❌ Project not found:', projectId);
      return res.status(404).json({ message: 'Project not found' });
    }

    if (!canUserAccessProject(project, userId)) {
      console.error('❌ Unauthorized access to project:', projectId);
      return res.status(403).json({ message: 'Unauthorized' });
    }

    console.log(`📁 Project has ${project.files.length} files`);

    // Find file in project (clean fileId in case it has extra characters)
    const cleanFileId = fileId.split(':')[0]; // Remove any trailing :1 or similar
    console.log('🔍 Looking for file with ID:', cleanFileId);

    let file = project.files.find(f => {
      const fId = f._id.toString();
      console.log(`  Checking project file: ${fId}`);
      return fId === cleanFileId;
    });

    // If not found in project.files, check CodeFile
    if (!file) {
      console.log('❌ File not found in project.files, checking CodeFile...');
      let CodeFile;
      try {
        CodeFile = require('../models/CodeFile');
        file = await CodeFile.findById(cleanFileId);
        if (file) {
          console.log('✅ File found in CodeFile:', file.name);
        }
      } catch (err) {
        console.warn('⚠️ Error checking CodeFile:', err.message);
      }
    }

    if (!file) {
      console.error('❌ File not found in project or CodeFile. Available project files:', project.files.map(f => f._id.toString()));
      return res.status(404).json({ message: 'File not found' });
    }

    console.log('✅ File found:', file.fileName || file.name);

    // Priority: Use database content (CodeFile.content) if available
    // This ensures we get the latest code from commits
    if (file.content) {
      console.log(`✅ Using database content for file, size: ${file.content.length} bytes`);
      return res.status(200).json({
        message: 'File loaded',
        fileName: file.fileName || file.name,
        content: file.content,
        size: file.fileSize,
      });
    }

    console.log('📋 File object:', JSON.stringify(file, null, 2));

    // Fallback: Read file from uploads folder if database content is not available
    // Extract filename from fileUrl (e.g., "/uploads/filename" -> "filename")
    let filename;
    
    if (file.fileUrl) {
      filename = file.fileUrl.replace('/uploads/', '');
    } else {
      // Fallback: try to find the file in uploads folder using projectId + fileName pattern
      console.warn('⚠️ File has no fileUrl, attempting fallback lookup');
      const uploadsDir = path.join(__dirname, '..', 'uploads');
      const files = fs.readdirSync(uploadsDir);
      const matching = files.find(f => f.includes(projectId) && f.includes(file.fileName || file.name));
      
      if (matching) {
        filename = matching;
        console.log('✅ Found file using fallback:', filename);
      } else {
        console.error('❌ Could not find file in uploads directory');
        return res.status(500).json({ message: 'File URL not configured properly' });
      }
    }

    const filePath = path.join(__dirname, '..', 'uploads', filename);
    
    console.log('📂 Reading file from path:', filePath);

    if (!fs.existsSync(filePath)) {
      console.error('❌ File not found at path:', filePath);
      return res.status(404).json({ message: 'File not found on disk' });
    }

    const content = fs.readFileSync(filePath, 'utf-8');
    console.log(`✅ File read successfully, size: ${content.length} bytes`);
    
    res.status(200).json({
      message: 'File loaded',
      fileName: file.fileName,
      content: content,
      size: file.fileSize,
    });
  } catch (error) {
    console.error('❌ Error reading file:', error.message);
    console.error('Stack trace:', error.stack);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
