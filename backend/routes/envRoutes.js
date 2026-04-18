/**
 * Environment Variables Routes
 */

const express = require('express');
const router = express.Router();
const envController = require('../controllers/envController');
const authMiddleware = require('../middleware/authMiddleware');
const { requirePermission, auditLog } = require('../middleware/rbac');

// All routes require authentication
router.use(authMiddleware);

/**
 * @route   GET /api/env/:projectId
 * @desc    Get environment variables
 * @access  Private
 */
router.get(
  '/:projectId',
  requirePermission('view_project'),
  envController.getEnvVariables
);

/**
 * @route   POST /api/env/:projectId/add
 * @desc    Add environment variable
 * @access  Private
 */
router.post(
  '/:projectId/add',
  requirePermission('edit_project'),
  auditLog('ADD_ENV_VAR'),
  envController.addEnvVariable
);

/**
 * @route   PUT /api/env/:projectId/update
 * @desc    Update environment variable
 * @access  Private
 */
router.put(
  '/:projectId/update',
  requirePermission('edit_project'),
  auditLog('UPDATE_ENV_VAR'),
  envController.updateEnvVariable
);

/**
 * @route   DELETE /api/env/:projectId/delete
 * @desc    Delete environment variable
 * @access  Private
 */
router.delete(
  '/:projectId/delete',
  requirePermission('edit_project'),
  auditLog('DELETE_ENV_VAR'),
  envController.deleteEnvVariable
);

/**
 * @route   GET /api/env/:projectId/export
 * @desc    Export as .env file
 * @access  Private
 */
router.get(
  '/:projectId/export',
  requirePermission('view_project'),
  envController.exportAsEnv
);

/**
 * @route   POST /api/env/:projectId/import
 * @desc    Import from .env file
 * @access  Private
 */
router.post(
  '/:projectId/import',
  requirePermission('edit_project'),
  auditLog('IMPORT_ENV_FILE'),
  envController.importEnvFile
);

module.exports = router;
