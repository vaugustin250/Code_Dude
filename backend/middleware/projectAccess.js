const Project = require('../models/Project');

const ROLE_RANK = {
  viewer: 1,
  editor: 2,
  admin: 3,
  owner: 4,
};

const getProjectIdFromRequest = (req) => {
  return (
    req.params?.projectId ||
    req.body?.projectId ||
    req.query?.projectId ||
    null
  );
};

const getUserProjectRole = (project, userId) => {
  if (!project || !userId) return null;
  if (project.userId?.toString() === userId) return 'owner';

  const member = project.members?.find(
    (m) => m.userId?.toString() === userId
  );
  return member?.role || null;
};

const requireProjectRole = (minimumRole = 'viewer', options = {}) => {
  const { allowMissingProjectId = false } = options;

  return async (req, res, next) => {
    try {
      const projectId = getProjectIdFromRequest(req);
      if (!projectId) {
        if (allowMissingProjectId) return next();
        return res.status(400).json({ message: 'projectId is required' });
      }

      const project = await Project.findById(projectId);
      if (!project) {
        return res.status(404).json({ message: 'Project not found' });
      }

      const role = getUserProjectRole(project, req.userId);
      if (!role) {
        return res.status(403).json({ message: 'No access to project' });
      }

      const requiredRank = ROLE_RANK[minimumRole] || ROLE_RANK.viewer;
      const currentRank = ROLE_RANK[role] || 0;

      if (currentRank < requiredRank) {
        return res.status(403).json({ message: 'Insufficient permissions' });
      }

      req.project = project;
      req.projectRole = role;
      next();
    } catch (error) {
      console.error('Project access error:', error.message);
      res.status(500).json({ message: 'Project access check failed' });
    }
  };
};

module.exports = {
  requireProjectRole,
  getUserProjectRole,
};
