/**
 * RBAC Middleware - Role-Based Access Control
 */

const Project = require('../models/Project');

/**
 * Define role permissions
 */
const rolePermissions = {
  'admin': [
    'create_project',
    'edit_project',
    'delete_project',
    'manage_members',
    'view_analytics',
    'execute_code',
    'create_commits',
    'manage_settings',
    'delete_files',
    'manage_access_control'
  ],
  
  'owner': [
    'create_project',
    'edit_project',
    'delete_project',
    'manage_members',
    'view_analytics',
    'execute_code',
    'create_commits',
    'manage_settings',
    'delete_files'
  ],
  
  'editor': [
    'edit_project',
    'execute_code',
    'create_commits',
    'create_files',
    'edit_files',
    'delete_own_files',
    'view_analytics',
    'create_comments'
  ],
  
  'reviewer': [
    'view_project',
    'view_analytics',
    'create_comments',
    'review_code',
    'execute_code'
  ],
  
  'viewer': [
    'view_project',
    'view_analytics'
  ],
  
  'guest': [
    'view_project'
  ]
};

/**
 * Check if user has permission
 */
function hasPermission(userRole, permission) {
  if (!rolePermissions[userRole]) return false;
  return rolePermissions[userRole].includes(permission);
}

/**
 * Require permission middleware
 */
function requirePermission(permission) {
  return async (req, res, next) => {
    try {
      const { projectId } = req.params;
      const userId = req.userId;
      
      const project = await Project.findById(projectId);
      if (!project) return res.status(404).json({ message: 'Project not found' });
      
      // Determine user role
      let userRole = 'guest';
      
      if (project.userId.toString() === userId) {
        userRole = 'owner';
      } else {
        const member = project.members.find(m => m.userId.toString() === userId);
        if (member) {
          userRole = member.role || 'viewer';
        }
      }
      
      // Check permission
      if (!hasPermission(userRole, permission)) {
        return res.status(403).json({
          message: `Permission denied. Required: ${permission}`,
          userRole
        });
      }
      
      req.userRole = userRole;
      next();
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };
}

/**
 * Require specific role
 */
function requireRole(roles) {
  return async (req, res, next) => {
    try {
      const { projectId } = req.params;
      const userId = req.userId;
      
      const project = await Project.findById(projectId);
      if (!project) return res.status(404).json({ message: 'Project not found' });
      
      let userRole = 'guest';
      if (project.userId.toString() === userId) {
        userRole = 'owner';
      } else {
        const member = project.members.find(m => m.userId.toString() === userId);
        if (member) userRole = member.role || 'viewer';
      }
      
      if (!roles.includes(userRole)) {
        return res.status(403).json({
          message: `Access denied. Required roles: ${roles.join(', ')}`,
          userRole
        });
      }
      
      req.userRole = userRole;
      next();
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };
}

/**
 * Audit log middleware
 */
function auditLog(action) {
  return async (req, res, next) => {
    const originalJson = res.json;
    
    res.json = function(data) {
      // Log the action
      console.log(`[AUDIT] User: ${req.userId}, Action: ${action}, Project: ${req.params.projectId}, Status: ${res.statusCode}, Timestamp: ${new Date().toISOString()}`);
      
      return originalJson.call(this, data);
    };
    
    next();
  };
}

/**
 * Get available roles
 */
function getAvailableRoles() {
  return Object.keys(rolePermissions);
}

/**
 * Get role permissions
 */
function getRolePermissions(role) {
  return rolePermissions[role] || [];
}

module.exports = {
  rolePermissions,
  hasPermission,
  requirePermission,
  requireRole,
  auditLog,
  getAvailableRoles,
  getRolePermissions
};
