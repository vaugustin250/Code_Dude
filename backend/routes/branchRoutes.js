const express = require('express');
const router = express.Router();
const branchController = require('../controllers/branchController');
const authMiddleware = require('../middleware/authMiddleware');

// All routes require authentication
router.use(authMiddleware);

// Create branch
router.post('/:projectId/branches', branchController.createBranch);

// List branches for project
router.get('/:projectId/branches', branchController.listBranches);

// Get branch details
router.get('/:projectId/branches/:branchId', branchController.getBranch);

// Update branch (description, protection rules)
router.put('/:projectId/branches/:branchId', branchController.updateBranch);

// Delete branch
router.delete('/:projectId/branches/:branchId', branchController.deleteBranch);

// Merge branch
router.post('/:projectId/branches/:sourceBranchId/merge', branchController.mergeBranch);

// Get commits in branch
router.get('/:projectId/branches/:branchName/commits', branchController.getBranchCommits);

// Resolve conflict
router.post('/:projectId/branches/conflicts/resolve', branchController.resolveConflict);

// Set default branch
router.post('/:projectId/branches/:branchId/set-default', branchController.setDefaultBranch);

module.exports = router;
