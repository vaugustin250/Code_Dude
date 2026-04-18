const Branch = require('../models/Branch');
const Project = require('../models/Project');
const Commit = require('../models/Commit');
const CodeFile = require('../models/CodeFile');
const crypto = require('crypto');

// CREATE branch
exports.createBranch = async (req, res) => {
  try {
    const { projectId, name, description, baseCommitId } = req.body;
    const userId = req.userId;
    const userName = req.headers['x-user-name'] || 'Unknown'; // Get from header or request

    // Check project exists and user has permission
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const hasPermission = project.userId.toString() === userId || 
                          project.members.some(m => m.userId.toString() === userId && ['editor', 'admin'].includes(m.role));
    if (!hasPermission) return res.status(403).json({ message: 'No permission' });

    // Check if branch already exists
    const existingBranch = await Branch.findOne({ projectId, name });
    if (existingBranch) return res.status(400).json({ message: 'Branch already exists' });

    // Create branch
    const branch = new Branch({
      projectId,
      name,
      description,
      createdBy: { userId, userName },
      baseCommitId: baseCommitId || null
    });

    await branch.save();
    
    // Broadcast to team
    global.io.to(`project-${projectId}`).emit('branch-created', { branch, userId, userName });

    res.status(201).json({ message: 'Branch created', branch });
  } catch (error) {
    console.error('Error creating branch:', error);
    res.status(500).json({ error: error.message });
  }
};

// LIST branches
exports.listBranches = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const branches = await Branch.find({ projectId })
      .sort({ isDefault: -1, createdAt: -1 });

    res.json({ branches });
  } catch (error) {
    console.error('Error listing branches:', error);
    res.status(500).json({ error: error.message });
  }
};

// GET branch details
exports.getBranch = async (req, res) => {
  try {
    const { projectId, branchId } = req.params;

    const branch = await Branch.findOne({ _id: branchId, projectId });
    if (!branch) return res.status(404).json({ message: 'Branch not found' });

    res.json({ branch });
  } catch (error) {
    console.error('Error getting branch:', error);
    res.status(500).json({ error: error.message });
  }
};

// UPDATE branch (description, protection rules)
exports.updateBranch = async (req, res) => {
  try {
    const { projectId, branchId } = req.params;
    const { description, isProtected, protectionRules } = req.body;
    const userId = req.userId;

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const hasPermission = project.userId.toString() === userId || 
                          project.members.some(m => m.userId.toString() === userId && m.role === 'admin');
    if (!hasPermission) return res.status(403).json({ message: 'No permission' });

    const branch = await Branch.findOneAndUpdate(
      { _id: branchId, projectId },
      { description, isProtected, protectionRules, updatedAt: new Date() },
      { new: true }
    );

    if (!branch) return res.status(404).json({ message: 'Branch not found' });

    global.io.to(`project-${projectId}`).emit('branch-updated', { branch });

    res.json({ message: 'Branch updated', branch });
  } catch (error) {
    console.error('Error updating branch:', error);
    res.status(500).json({ error: error.message });
  }
};

// DELETE branch
exports.deleteBranch = async (req, res) => {
  try {
    const { projectId, branchId } = req.params;
    const userId = req.userId;

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const hasPermission = project.userId.toString() === userId || 
                          project.members.some(m => m.userId.toString() === userId && m.role === 'admin');
    if (!hasPermission) return res.status(403).json({ message: 'No permission' });

    const branch = await Branch.findOne({ _id: branchId, projectId });
    if (!branch) return res.status(404).json({ message: 'Branch not found' });

    if (branch.isDefault) return res.status(400).json({ message: 'Cannot delete default branch' });

    await Branch.deleteOne({ _id: branchId });

    global.io.to(`project-${projectId}`).emit('branch-deleted', { branchId, branchName: branch.name });

    res.json({ message: 'Branch deleted' });
  } catch (error) {
    console.error('Error deleting branch:', error);
    res.status(500).json({ error: error.message });
  }
};

// MERGE branch into another
exports.mergeBranch = async (req, res) => {
  try {
    const { projectId, sourceBranchId } = req.params;
    const { targetBranchName, strategy } = req.body; // strategy: 'auto', 'manual', 'squash'
    const userId = req.userId;
    const userName = req.headers['x-user-name'] || 'Unknown';

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const hasPermission = project.userId.toString() === userId || 
                          project.members.some(m => m.userId.toString() === userId && ['editor', 'admin'].includes(m.role));
    if (!hasPermission) return res.status(403).json({ message: 'No permission' });

    // Get source and target branches
    const sourceBranch = await Branch.findOne({ _id: sourceBranchId, projectId });
    if (!sourceBranch) return res.status(404).json({ message: 'Source branch not found' });

    const targetBranch = await Branch.findOne({ projectId, name: targetBranchName });
    if (!targetBranch) return res.status(404).json({ message: 'Target branch not found' });

    // Get commits from both branches
    const sourceCommits = await Commit.find({ 
      projectId, 
      branchName: sourceBranch.name 
    }).sort({ createdAt: -1 });

    const targetCommits = await Commit.find({ 
      projectId, 
      branchName: targetBranch.name 
    }).sort({ createdAt: -1 });

    // Detect conflicts
    const conflicts = await detectConflicts(sourceCommits, targetCommits, projectId);

    if (conflicts.length > 0 && strategy === 'auto') {
      return res.status(409).json({ 
        message: 'Merge conflicts detected', 
        conflicts,
        requiresManualResolve: true 
      });
    }

    // Perform merge
    let mergedCommits = [];
    if (strategy === 'squash') {
      // Combine all source commits into one
      mergedCommits = [sourceCommits[0]]; // Just reference the latest
    } else {
      mergedCommits = sourceCommits;
    }

    // Update target branch with source commits
    const mergeCommit = new Commit({
      projectId,
      fileId: sourceCommits[0]?.fileId,
      branchName: targetBranch.name,
      userId,
      userName,
      message: `Merge branch '${sourceBranch.name}' into '${targetBranch.name}'`,
      code: sourceCommits[0]?.code,
      previousCode: targetCommits[0]?.code,
      isMergeCommit: true,
      mergedFromBranch: sourceBranch.name,
      conflictsResolved: conflicts.length > 0
    });

    await mergeCommit.save();

    // Update target branch latest commit
    targetBranch.latestCommitHash = crypto.randomBytes(10).toString('hex');
    targetBranch.latestCommitMessage = mergeCommit.message;
    targetBranch.latestCommitAuthor = { userId, userName };
    targetBranch.latestCommitTime = new Date();
    await targetBranch.save();

    global.io.to(`project-${projectId}`).emit('branch-merged', {
      sourceBranch: sourceBranch.name,
      targetBranch: targetBranch.name,
      mergeCommit,
      conflicts: conflicts.length > 0 ? conflicts : []
    });

    res.json({ 
      message: 'Branch merged successfully',
      mergeCommit,
      conflicts: conflicts.length > 0 ? conflicts : []
    });
  } catch (error) {
    console.error('Error merging branch:', error);
    res.status(500).json({ error: error.message });
  }
};

// DETECT conflicts between branches
async function detectConflicts(sourceCommits, targetCommits, projectId) {
  const conflicts = [];

  // Get all files in both branches
  const sourceFiles = new Map();
  const targetFiles = new Map();

  for (const commit of sourceCommits) {
    const file = await CodeFile.findById(commit.fileId).select('name');
    if (file) sourceFiles.set(commit.fileId.toString(), commit);
  }

  for (const commit of targetCommits) {
    const file = await CodeFile.findById(commit.fileId).select('name');
    if (file) targetFiles.set(commit.fileId.toString(), commit);
  }

  // Check for conflicting changes
  for (const [fileId, sourceCommit] of sourceFiles) {
    if (targetFiles.has(fileId)) {
      const targetCommit = targetFiles.get(fileId);
      
      // Simple conflict detection: both modified same file differently
      if (sourceCommit.code !== targetCommit.code && 
          sourceCommit.previousCode !== targetCommit.previousCode) {
        conflicts.push({
          fileId,
          sourceVersion: sourceCommit.code,
          targetVersion: targetCommit.code,
          commonAncestor: sourceCommit.previousCode
        });
      }
    }
  }

  return conflicts;
}

// RESOLVE conflicts manually
exports.resolveConflict = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { fileId, resolvedCode, resolutionStrategy } = req.body;
    const userId = req.userId;
    const userName = req.headers['x-user-name'] || 'Unknown';

    // Create resolution commit
    const resolveCommit = new Commit({
      projectId,
      fileId,
      userId,
      userName,
      message: `Resolved merge conflict in file`,
      code: resolvedCode,
      isConflictResolution: true,
      resolutionStrategy
    });

    await resolveCommit.save();

    global.io.to(`project-${projectId}`).emit('conflict-resolved', { fileId, resolveCommit });

    res.json({ message: 'Conflict resolved', commit: resolveCommit });
  } catch (error) {
    console.error('Error resolving conflict:', error);
    res.status(500).json({ error: error.message });
  }
};

// GET commits for a branch
exports.getBranchCommits = async (req, res) => {
  try {
    const { projectId, branchName } = req.params;
    const { limit = 50, offset = 0 } = req.query;

    const commits = await Commit.find({ 
      projectId, 
      branchName 
    })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(offset))
      .populate('fileId', 'name');

    const total = await Commit.countDocuments({ projectId, branchName });

    res.json({ commits, total });
  } catch (error) {
    console.error('Error getting branch commits:', error);
    res.status(500).json({ error: error.message });
  }
};

// SET default branch
exports.setDefaultBranch = async (req, res) => {
  try {
    const { projectId, branchId } = req.params;
    const userId = req.userId;

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const hasPermission = project.userId.toString() === userId || 
                          project.members.some(m => m.userId.toString() === userId && m.role === 'admin');
    if (!hasPermission) return res.status(403).json({ message: 'No permission' });

    // Remove default flag from current default
    await Branch.updateMany({ projectId }, { isDefault: false });

    // Set new default
    const branch = await Branch.findByIdAndUpdate(branchId, { isDefault: true }, { new: true });
    if (!branch) return res.status(404).json({ message: 'Branch not found' });

    global.io.to(`project-${projectId}`).emit('default-branch-changed', { branch });

    res.json({ message: 'Default branch updated', branch });
  } catch (error) {
    console.error('Error setting default branch:', error);
    res.status(500).json({ error: error.message });
  }
};
