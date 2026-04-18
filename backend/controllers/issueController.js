const Issue = require('../models/Issue');
const Project = require('../models/Project');

// CREATE issue
exports.createIssue = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { title, description, type, priority, labels, assignees, dueDate, estimatedHours } = req.body;
    const userId = req.userId;
    const userName = req.headers['x-user-name'] || 'Unknown';

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const issue = new Issue({
      projectId,
      title,
      description,
      type: type || 'task',
      priority: priority || 'medium',
      labels: labels || [],
      assignees: (assignees || []).map(a => ({ userId: a.userId, userName: a.userName, assignedAt: new Date() })),
      creator: { userId, userName },
      dueDate,
      estimatedHours
    });

    await issue.save();

    global.io.to(`project-${projectId}`).emit('issue-created', { issue, creator: { userId, userName } });

    res.status(201).json({ message: 'Issue created', issue });
  } catch (error) {
    console.error('Error creating issue:', error);
    res.status(500).json({ error: error.message });
  }
};

// LIST issues
exports.listIssues = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { status, type, priority, assignee, labels, search, sortBy = 'createdAt', limit = 50, offset = 0 } = req.query;

    let filter = { projectId };

    if (status) filter.status = status;
    if (type) filter.type = type;
    if (priority) filter.priority = priority;
    if (assignee) filter['assignees.userId'] = assignee;
    if (labels) filter.labels = { $in: Array.isArray(labels) ? labels : [labels] };
    if (search) filter.$text = { $search: search };

    const issues = await Issue.find(filter)
      .sort({ [sortBy]: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(offset));

    const total = await Issue.countDocuments(filter);

    res.json({ issues, total });
  } catch (error) {
    console.error('Error listing issues:', error);
    res.status(500).json({ error: error.message });
  }
};

// GET issue details
exports.getIssue = async (req, res) => {
  try {
    const { projectId, issueId } = req.params;

    const issue = await Issue.findOne({ _id: issueId, projectId });
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    res.json({ issue });
  } catch (error) {
    console.error('Error getting issue:', error);
    res.status(500).json({ error: error.message });
  }
};

// UPDATE issue
exports.updateIssue = async (req, res) => {
  try {
    const { projectId, issueId } = req.params;
    const { title, description, type, status, priority, labels, assignees, dueDate, estimatedHours, actualHours } = req.body;
    const userId = req.userId;
    const userName = req.headers['x-user-name'] || 'Unknown';

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const hasPermission = project.userId.toString() === userId || 
                          project.members.some(m => m.userId.toString() === userId && ['editor', 'admin'].includes(m.role));
    if (!hasPermission) return res.status(403).json({ message: 'No permission' });

    const updateData = { updatedAt: new Date() };
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (type !== undefined) updateData.type = type;
    if (status !== undefined) updateData.status = status;
    if (priority !== undefined) updateData.priority = priority;
    if (labels !== undefined) updateData.labels = labels;
    if (assignees !== undefined) updateData.assignees = assignees.map(a => ({ userId: a.userId, userName: a.userName, assignedAt: new Date() }));
    if (dueDate !== undefined) updateData.dueDate = dueDate;
    if (estimatedHours !== undefined) updateData.estimatedHours = estimatedHours;
    if (actualHours !== undefined) updateData.actualHours = actualHours;

    // Handle status change to closed
    if (status === 'closed') {
      updateData.closedAt = new Date();
      updateData.closedBy = { userId, userName: req.user.userName };
    }

    const issue = await Issue.findOneAndUpdate(
      { _id: issueId, projectId },
      updateData,
      { new: true }
    );

    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    global.io.to(`project-${projectId}`).emit('issue-updated', { issue });

    res.json({ message: 'Issue updated', issue });
  } catch (error) {
    console.error('Error updating issue:', error);
    res.status(500).json({ error: error.message });
  }
};

// ADD comment to issue
exports.addComment = async (req, res) => {
  try {
    const { projectId, issueId } = req.params;
    const { text } = req.body;
    const userId = req.userId;
    const userName = req.headers['x-user-name'] || 'Unknown';

    const issue = await Issue.findOne({ _id: issueId, projectId });
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    issue.comments.push({
      userId,
      userName,
      text,
      createdAt: new Date()
    });

    await issue.save();

    global.io.to(`project-${projectId}`).emit('issue-comment-added', { issueId, comment: issue.comments[issue.comments.length - 1] });

    res.json({ message: 'Comment added', comment: issue.comments[issue.comments.length - 1] });
  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(500).json({ error: error.message });
  }
};

// LINK issue to commit
exports.linkCommit = async (req, res) => {
  try {
    const { projectId, issueId } = req.params;
    const { commitId } = req.body;

    const issue = await Issue.findOne({ _id: issueId, projectId });
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    if (!issue.relatedCommits.includes(commitId)) {
      issue.relatedCommits.push(commitId);
    }

    await issue.save();

    res.json({ message: 'Commit linked to issue', issue });
  } catch (error) {
    console.error('Error linking commit:', error);
    res.status(500).json({ error: error.message });
  }
};

// DELETE issue
exports.deleteIssue = async (req, res) => {
  try {
    const { projectId, issueId } = req.params;
    const userId = req.userId;

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const hasPermission = project.userId.toString() === userId || 
                          project.members.some(m => m.userId.toString() === userId && m.role === 'admin');
    if (!hasPermission) return res.status(403).json({ message: 'No permission' });

    const issue = await Issue.findOneAndDelete({ _id: issueId, projectId });
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    global.io.to(`project-${projectId}`).emit('issue-deleted', { issueId });

    res.json({ message: 'Issue deleted' });
  } catch (error) {
    console.error('Error deleting issue:', error);
    res.status(500).json({ error: error.message });
  }
};

// GET issue statistics
exports.getIssueStats = async (req, res) => {
  try {
    const { projectId } = req.params;

    const stats = {
      total: await Issue.countDocuments({ projectId }),
      byStatus: await Issue.aggregate([
        { $match: { projectId: require('mongoose').Types.ObjectId(projectId) } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      byPriority: await Issue.aggregate([
        { $match: { projectId: require('mongoose').Types.ObjectId(projectId) } },
        { $group: { _id: '$priority', count: { $sum: 1 } } }
      ]),
      byType: await Issue.aggregate([
        { $match: { projectId: require('mongoose').Types.ObjectId(projectId) } },
        { $group: { _id: '$type', count: { $sum: 1 } } }
      ])
    };

    res.json({ stats });
  } catch (error) {
    console.error('Error getting issue stats:', error);
    res.status(500).json({ error: error.message });
  }
};
