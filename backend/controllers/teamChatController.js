const TeamMessage = require('../models/TeamMessage');
const Project = require('../models/Project');
const User = require('../models/User');

// Helper function to check if user can access project
const canUserAccessProject = (project, userId) => {
  const isOwner = project.userId.toString() === userId;
  const isMember = project.members.some(m => m.userId.toString() === userId);
  return isOwner || isMember;
};

// Send a team message
exports.sendTeamMessage = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { content } = req.body;
    const userId = req.userId;

    console.log('💬 Team message:', { projectId, userId, contentLength: content?.length });

    // Validate inputs
    if (!projectId || !content) {
      return res.status(400).json({ message: 'projectId and content are required' });
    }

    // Validate project access
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (!canUserAccessProject(project, userId)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    // Get sender info
    const sender = await User.findById(userId);
    if (!sender) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Create team message
    const teamMessage = new TeamMessage({
      projectId,
      senderId: userId,
      senderName: sender.username,
      senderEmail: sender.email,
      content,
    });

    await teamMessage.save();

    console.log(`✅ Team message saved: ${teamMessage._id}`);

    // Populate sender info for response
    await teamMessage.populate('senderId', 'name email');

    res.status(201).json({
      message: 'Message sent successfully',
      data: teamMessage,
    });
  } catch (error) {
    console.error('❌ Error sending team message:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all team messages for a project
exports.getTeamMessages = async (req, res) => {
  try {
    const { projectId } = req.params;
    const userId = req.userId;

    console.log(`📨 Getting team messages for project: ${projectId}`);

    // Validate project access
    const project = await Project.findById(projectId);
    if (!project || !canUserAccessProject(project, userId)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    // Get messages
    const messages = await TeamMessage.find({ projectId })
      .populate('senderId', 'name email')
      .sort({ createdAt: 1 })
      .lean();

    console.log(`📬 Found ${messages.length} team messages`);

    res.status(200).json({
      messages,
      count: messages.length,
    });
  } catch (error) {
    console.error('❌ Error getting team messages:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get team messages with pagination (for large projects)
exports.getTeamMessagesPaginated = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const userId = req.userId;

    // Validate project access
    const project = await Project.findById(projectId);
    if (!project || !canUserAccessProject(project, userId)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const skip = (page - 1) * limit;

    const messages = await TeamMessage.find({ projectId })
      .populate('senderId', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await TeamMessage.countDocuments({ projectId });

    res.status(200).json({
      messages: messages.reverse(),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('❌ Error getting paginated messages:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete a team message (only sender or owner can delete)
exports.deleteTeamMessage = async (req, res) => {
  try {
    const { projectId, messageId } = req.params;
    const userId = req.userId;

    console.log(`🗑️ Deleting message: ${messageId}`);

    // Validate project access
    const project = await Project.findById(projectId);
    if (!project || !canUserAccessProject(project, userId)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    // Get message
    const message = await TeamMessage.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    // Check if user is sender or project owner
    const isSender = message.senderId.toString() === userId;
    const isOwner = project.userId.toString() === userId;

    if (!isSender && !isOwner) {
      return res.status(403).json({ message: 'Only sender or project owner can delete' });
    }

    // Delete message
    await TeamMessage.findByIdAndDelete(messageId);

    console.log(`✅ Message deleted: ${messageId}`);

    res.status(200).json({ message: 'Message deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting message:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Edit a team message (only sender can edit)
exports.editTeamMessage = async (req, res) => {
  try {
    const { projectId, messageId } = req.params;
    const { content } = req.body;
    const userId = req.userId;

    console.log(`✏️ Editing message: ${messageId}`);

    if (!content) {
      return res.status(400).json({ message: 'Content is required' });
    }

    // Validate project access
    const project = await Project.findById(projectId);
    if (!project || !canUserAccessProject(project, userId)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    // Get message
    const message = await TeamMessage.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    // Only sender can edit
    if (message.senderId.toString() !== userId) {
      return res.status(403).json({ message: 'Only sender can edit message' });
    }

    // Update message
    message.content = content;
    await message.save();

    await message.populate('senderId', 'name email');

    console.log(`✅ Message edited: ${messageId}`);

    res.status(200).json({
      message: 'Message updated successfully',
      data: message,
    });
  } catch (error) {
    console.error('❌ Error editing message:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get unread message count for project
exports.getUnreadCount = async (req, res) => {
  try {
    const { projectId } = req.params;
    const userId = req.userId;

    // Validate project access
    const project = await Project.findById(projectId);
    if (!project || !canUserAccessProject(project, userId)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    // Get count of recent messages (messages from last hour)
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const count = await TeamMessage.countDocuments({
      projectId,
      createdAt: { $gte: oneHourAgo },
    });

    res.status(200).json({ unreadCount: count });
  } catch (error) {
    console.error('❌ Error getting unread count:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
