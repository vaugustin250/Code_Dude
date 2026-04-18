const express = require('express');
const router = express.Router();
const FolderManager = require('../utils/folderManager');
const Project = require('../models/Project');
const activityController = require('../controllers/activityController');

/**
 * POST /api/folders/create
 * Create a new folder
 */
router.post('/create', async (req, res) => {
  try {
    const { projectId, folderName, parentFolderId, userName, userId } = req.body;

    if (!projectId || !folderName) {
      return res.status(400).json({
        error: 'Missing required fields',
      });
    }

    const folder = await FolderManager.createFolder(projectId, folderName, parentFolderId || null);

    // Log activity using Activity model
    if (userId && userName) {
      await activityController.logFolderCreated(projectId, userId, userName, folderName, folder._id);
    }

    // Broadcast folder creation as activity
    if (req.io && projectId && userName) {
      const roomId = `project-${projectId}`;
      req.io.to(roomId).emit('folder-created', {
        projectId,
        folderId: folder._id,
        folderName,
        parentFolderId: parentFolderId || null,
        userId,
        userName,
        timestamp: new Date(),
      });
      console.log(`📁 Broadcast: ${userName} created folder "${folderName}"`);
    }

    res.status(201).json({
      success: true,
      folder,
      message: 'Folder created successfully',
    });
  } catch (error) {
    console.error('Error creating folder:', error);
    res.status(500).json({
      error: error.message || 'Failed to create folder',
    });
  }
});

/**
 * GET /api/folders/contents/:projectId
 * Get folder contents
 */
router.get('/contents/:projectId', async (req, res) => {
  try {
    const { projectId } = req.params;
    const { folderId } = req.query;

    const contents = await FolderManager.getFolderContents(projectId, folderId || null);

    res.json({
      success: true,
      contents,
      total: contents.length,
    });
  } catch (error) {
    console.error('Error getting folder contents:', error);
    res.status(500).json({
      error: 'Failed to get folder contents',
      details: error.message,
    });
  }
});

/**
 * GET /api/folders/tree/:projectId
 * Get full folder tree
 */
router.get('/tree/:projectId', async (req, res) => {
  try {
    const { projectId } = req.params;
    const { folderId } = req.query;

    const tree = await FolderManager.getFolderTree(projectId, folderId || null);

    res.json({
      success: true,
      tree,
    });
  } catch (error) {
    console.error('Error getting folder tree:', error);
    res.status(500).json({
      error: 'Failed to get folder tree',
      details: error.message,
    });
  }
});

/**
 * PUT /api/folders/rename/:folderId
 * Rename a folder
 */
router.put('/rename/:folderId', async (req, res) => {
  try {
    const { folderId } = req.params;
    const { newName } = req.body;

    if (!newName) {
      return res.status(400).json({
        error: 'New name is required',
      });
    }

    const folder = await FolderManager.renameFolder(folderId, newName);

    res.json({
      success: true,
      folder,
      message: 'Folder renamed successfully',
    });
  } catch (error) {
    console.error('Error renaming folder:', error);
    res.status(500).json({
      error: error.message || 'Failed to rename folder',
    });
  }
});

/**
 * DELETE /api/folders/delete/:folderId
 * Delete a folder and its contents
 */
router.delete('/delete/:folderId', async (req, res) => {
  try {
    const { folderId } = req.params;
    const { projectId, folderName, userName, userId } = req.body;

    if (!projectId) {
      return res.status(400).json({
        error: 'projectId is required',
      });
    }

    const result = await FolderManager.deleteFolder(folderId);

    // Log activity using Activity model
    if (userId && userName && folderName) {
      await activityController.logFolderDeleted(projectId, userId, userName, folderName, folderId);
    }

    // Broadcast folder deletion as activity
    if (req.io && projectId && userName) {
      const roomId = `project-${projectId}`;
      req.io.to(roomId).emit('folder-deleted', {
        projectId,
        folderId,
        folderName,
        userId,
        userName,
        timestamp: new Date(),
      });
      console.log(`🗑️ Broadcast: ${userName} deleted folder "${folderName}"`);
    }

    res.json({
      success: true,
      result,
      message: 'Folder deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting folder:', error);
    res.status(500).json({
      error: error.message || 'Failed to delete folder',
    });
  }
});

/**
 * POST /api/folders/move
 * Move a file or folder
 */
router.post('/move', async (req, res) => {
  try {
    const { itemId, newParentFolderId } = req.body;

    if (!itemId) {
      return res.status(400).json({
        error: 'Item ID is required',
      });
    }

    const item = await FolderManager.moveItem(itemId, newParentFolderId || null);

    res.json({
      success: true,
      item,
      message: 'Item moved successfully',
    });
  } catch (error) {
    console.error('Error moving item:', error);
    res.status(500).json({
      error: error.message || 'Failed to move item',
    });
  }
});

/**
 * GET /api/folders/stats/:folderId
 * Get folder statistics
 */
router.get('/stats/:folderId', async (req, res) => {
  try {
    const { folderId } = req.params;

    const stats = await FolderManager.getFolderStats(folderId);

    res.json({
      success: true,
      stats,
    });
  } catch (error) {
    console.error('Error getting folder stats:', error);
    res.status(500).json({
      error: 'Failed to get folder stats',
      details: error.message,
    });
  }
});

/**
 * DELETE /api/folders/file/:fileId
 * Delete a file
 */
router.delete('/file/:fileId', async (req, res) => {
  try {
    const { fileId } = req.params;
    const { projectId, fileName, userName, userId } = req.body;

    if (!projectId) {
      return res.status(400).json({
        error: 'projectId is required',
      });
    }

    const result = await FolderManager.deleteFile(fileId);

    // Log activity using Activity model
    if (userId && userName && fileName) {
      await activityController.logFileDeleted(projectId, userId, userName, fileName, fileId);
    }

    // Broadcast file deletion as activity
    if (req.io && projectId && userName) {
      const roomId = `project-${projectId}`;
      req.io.to(roomId).emit('file-deleted', {
        projectId,
        fileId,
        fileName,
        userId,
        userName,
        timestamp: new Date(),
      });
      console.log(`🗑️ Broadcast: ${userName} deleted file "${fileName}"`);
    }

    res.json({
      success: true,
      result,
      message: 'File deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting file:', error);
    res.status(500).json({
      error: error.message || 'Failed to delete file',
    });
  }
});

module.exports = router;
