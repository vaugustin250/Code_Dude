const Release = require('../models/Release');
const Project = require('../models/Project');

// CREATE release
exports.createRelease = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { version, name, description, releaseNotes, branchName, relatedIssues, tags } = req.body;
    const userId = req.userId;
    const userName = req.headers['x-user-name'] || 'Unknown';

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const hasPermission = project.userId.toString() === userId || 
                          project.members.some(m => m.userId.toString() === userId && ['editor', 'admin'].includes(m.role));
    if (!hasPermission) return res.status(403).json({ message: 'No permission' });

    // Check if version already exists
    const existingRelease = await Release.findOne({ projectId, version });
    if (existingRelease) return res.status(400).json({ message: 'Version already exists' });

    const release = new Release({
      projectId,
      version,
      name: name || `Release ${version}`,
      description,
      releaseNotes,
      branchName: branchName || 'main',
      relatedIssues: relatedIssues || [],
      createdBy: { userId, userName },
      status: 'draft',
      tags: tags || []
    });

    await release.save();

    global.io.to(`project-${projectId}`).emit('release-created', { release, creator: { userId, userName } });

    res.status(201).json({ message: 'Release created', release });
  } catch (error) {
    console.error('Error creating release:', error);
    res.status(500).json({ error: error.message });
  }
};

// LIST releases
exports.listReleases = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { status, sortBy = 'releasedAt', limit = 50, offset = 0 } = req.query;

    let filter = { projectId };
    if (status) filter.status = status;

    const releases = await Release.find(filter)
      .sort({ [sortBy]: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(offset));

    const total = await Release.countDocuments(filter);

    res.json({ releases, total });
  } catch (error) {
    console.error('Error listing releases:', error);
    res.status(500).json({ error: error.message });
  }
};

// GET release details
exports.getRelease = async (req, res) => {
  try {
    const { projectId, releaseId } = req.params;

    const release = await Release.findOne({ _id: releaseId, projectId })
      .populate('relatedCommits', 'message')
      .populate('relatedIssues', 'title status');

    if (!release) return res.status(404).json({ message: 'Release not found' });

    res.json({ release });
  } catch (error) {
    console.error('Error getting release:', error);
    res.status(500).json({ error: error.message });
  }
};

// UPDATE release
exports.updateRelease = async (req, res) => {
  try {
    const { projectId, releaseId } = req.params;
    const { name, description, releaseNotes, tags } = req.body;
    const userId = req.userId;

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const hasPermission = project.userId.toString() === userId || 
                          project.members.some(m => m.userId.toString() === userId && ['editor', 'admin'].includes(m.role));
    if (!hasPermission) return res.status(403).json({ message: 'No permission' });

    const updateData = { updatedAt: new Date() };
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (releaseNotes !== undefined) updateData.releaseNotes = releaseNotes;
    if (tags !== undefined) updateData.tags = tags;

    const release = await Release.findOneAndUpdate(
      { _id: releaseId, projectId },
      updateData,
      { new: true }
    );

    if (!release) return res.status(404).json({ message: 'Release not found' });

    global.io.to(`project-${projectId}`).emit('release-updated', { release });

    res.json({ message: 'Release updated', release });
  } catch (error) {
    console.error('Error updating release:', error);
    res.status(500).json({ error: error.message });
  }
};

// PUBLISH release
exports.publishRelease = async (req, res) => {
  try {
    const { projectId, releaseId } = req.params;
    const userId = req.userId;
    const userName = req.headers['x-user-name'] || 'Unknown';

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const hasPermission = project.userId.toString() === userId || 
                          project.members.some(m => m.userId.toString() === userId && m.role === 'admin');
    if (!hasPermission) return res.status(403).json({ message: 'No permission' });

    const release = await Release.findOneAndUpdate(
      { _id: releaseId, projectId },
      { 
        status: 'released',
        releasedAt: new Date(),
        updatedAt: new Date()
      },
      { new: true }
    );

    if (!release) return res.status(404).json({ message: 'Release not found' });

    global.io.to(`project-${projectId}`).emit('release-published', { release, publishedBy: { userId, userName } });

    res.json({ message: 'Release published', release });
  } catch (error) {
    console.error('Error publishing release:', error);
    res.status(500).json({ error: error.message });
  }
};

// DEPRECATE release
exports.deprecateRelease = async (req, res) => {
  try {
    const { projectId, releaseId } = req.params;
    const userId = req.userId;

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const hasPermission = project.userId.toString() === userId || 
                          project.members.some(m => m.userId.toString() === userId && m.role === 'admin');
    if (!hasPermission) return res.status(403).json({ message: 'No permission' });

    const release = await Release.findOneAndUpdate(
      { _id: releaseId, projectId },
      { status: 'deprecated', updatedAt: new Date() },
      { new: true }
    );

    if (!release) return res.status(404).json({ message: 'Release not found' });

    global.io.to(`project-${projectId}`).emit('release-deprecated', { release });

    res.json({ message: 'Release deprecated', release });
  } catch (error) {
    console.error('Error deprecating release:', error);
    res.status(500).json({ error: error.message });
  }
};

// ADD artifact
exports.addArtifact = async (req, res) => {
  try {
    const { projectId, releaseId } = req.params;
    const { name, url, size } = req.body;

    const release = await Release.findOne({ _id: releaseId, projectId });
    if (!release) return res.status(404).json({ message: 'Release not found' });

    release.artifacts.push({
      name,
      url,
      size,
      uploadedAt: new Date()
    });

    await release.save();

    global.io.to(`project-${projectId}`).emit('release-artifact-added', { releaseId, artifact: release.artifacts[release.artifacts.length - 1] });

    res.json({ message: 'Artifact added', artifact: release.artifacts[release.artifacts.length - 1] });
  } catch (error) {
    console.error('Error adding artifact:', error);
    res.status(500).json({ error: error.message });
  }
};

// LINK commits to release
exports.linkCommits = async (req, res) => {
  try {
    const { projectId, releaseId } = req.params;
    const { commitIds } = req.body;

    const release = await Release.findOne({ _id: releaseId, projectId });
    if (!release) return res.status(404).json({ message: 'Release not found' });

    for (const commitId of commitIds) {
      if (!release.relatedCommits.includes(commitId)) {
        release.relatedCommits.push(commitId);
      }
    }

    await release.save();

    res.json({ message: 'Commits linked to release', release });
  } catch (error) {
    console.error('Error linking commits:', error);
    res.status(500).json({ error: error.message });
  }
};

// DELETE release
exports.deleteRelease = async (req, res) => {
  try {
    const { projectId, releaseId } = req.params;
    const userId = req.userId;

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const hasPermission = project.userId.toString() === userId || 
                          project.members.some(m => m.userId.toString() === userId && m.role === 'admin');
    if (!hasPermission) return res.status(403).json({ message: 'No permission' });

    const release = await Release.findOneAndDelete({ _id: releaseId, projectId });
    if (!release) return res.status(404).json({ message: 'Release not found' });

    global.io.to(`project-${projectId}`).emit('release-deleted', { releaseId });

    res.json({ message: 'Release deleted' });
  } catch (error) {
    console.error('Error deleting release:', error);
    res.status(500).json({ error: error.message });
  }
};

// GENERATE changelog
exports.generateChangelog = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { fromVersion, toVersion } = req.query;

    let filter = { projectId, status: 'released' };
    if (fromVersion) filter.version = { $gte: fromVersion };
    if (toVersion) filter.version = { $lte: toVersion };

    const releases = await Release.find(filter)
      .sort({ releasedAt: -1 })
      .populate('relatedIssues', 'title type')
      .populate('relatedCommits', 'message');

    // Generate markdown changelog
    let changelog = '# Changelog\n\n';
    for (const release of releases) {
      changelog += `## [${release.version}] - ${release.releasedAt.toISOString().split('T')[0]}\n`;
      if (release.releaseNotes) changelog += `${release.releaseNotes}\n`;
      if (release.relatedIssues.length > 0) {
        changelog += '\n### Fixed Issues\n';
        release.relatedIssues.forEach(issue => {
          changelog += `- ${issue.title} (${issue.type})\n`;
        });
      }
      changelog += '\n';
    }

    res.json({ changelog, releases });
  } catch (error) {
    console.error('Error generating changelog:', error);
    res.status(500).json({ error: error.message });
  }
};
