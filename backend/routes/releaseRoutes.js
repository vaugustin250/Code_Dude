const express = require('express');
const router = express.Router();
const releaseController = require('../controllers/releaseController');
const authMiddleware = require('../middleware/authMiddleware');

// All routes require authentication
router.use(authMiddleware);

// Create release
router.post('/:projectId/releases', releaseController.createRelease);

// List releases
router.get('/:projectId/releases', releaseController.listReleases);

// Get release details
router.get('/:projectId/releases/:releaseId', releaseController.getRelease);

// Update release
router.put('/:projectId/releases/:releaseId', releaseController.updateRelease);

// Publish release
router.post('/:projectId/releases/:releaseId/publish', releaseController.publishRelease);

// Deprecate release
router.post('/:projectId/releases/:releaseId/deprecate', releaseController.deprecateRelease);

// Add artifact
router.post('/:projectId/releases/:releaseId/artifacts', releaseController.addArtifact);

// Link commits to release
router.post('/:projectId/releases/:releaseId/commits', releaseController.linkCommits);

// Delete release
router.delete('/:projectId/releases/:releaseId', releaseController.deleteRelease);

// Generate changelog
router.get('/:projectId/releases/changelog', releaseController.generateChangelog);

module.exports = router;
