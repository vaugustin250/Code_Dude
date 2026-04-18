/**
 * Folder Manager - Handles folder creation and file organization
 * Allows hierarchical organization of project files
 */

let CodeFile;

try {
  CodeFile = require('../models/CodeFile');
} catch (err) {
  console.warn('CodeFile model not loaded yet');
}

class FolderManager {
  /**
   * Create a new folder in a project
   * @param {string} projectId - Project ID
   * @param {string} folderName - Folder name
   * @param {string} parentFolderId - Parent folder ID (null for root)
   * @returns {Promise<Object>} - Folder object
   */
  static async createFolder(projectId, folderName, parentFolderId = null) {
    try {
      // Reload model if needed
      if (!CodeFile) CodeFile = require('../models/CodeFile');

      // Check if folder already exists at this level
      const existing = await CodeFile.findOne({
        projectId,
        isFolder: true,
        name: folderName,
        parentFolderId: parentFolderId || null,
      });

      if (existing) {
        throw new Error('Folder already exists at this location');
      }

      const folder = await CodeFile.create({
        projectId,
        fileName: folderName,
        name: folderName,
        isFolder: true,
        parentFolderId: parentFolderId || null,
        content: '',
        path: await this.constructFolderPath(projectId, folderName, parentFolderId),
        fileType: 'folder',
        createdAt: new Date(),
      });

      return folder.toObject();
    } catch (error) {
      console.error('Error creating folder:', error);
      throw error;
    }
  }

  /**
   * Get folder contents (files and subfolders)
   * @param {string} folderId - Folder ID (null for root)
   * @returns {Promise<Array>} - Array of files and folders
   */
  static async getFolderContents(projectId, folderId = null) {
    try {
      if (!CodeFile) CodeFile = require('../models/CodeFile');

      const contents = await CodeFile.find({
        projectId,
        parentFolderId: folderId || null,
      })
        .select('_id name fileName isFolder fileType fileSize createdAt updatedAt')
        .sort({ isFolder: -1, name: 1 })
        .lean();

      return contents;
    } catch (error) {
      console.error('Error getting folder contents:', error);
      throw error;
    }
  }

  /**
   * Get full folder tree structure
   * @param {string} projectId - Project ID
   * @param {string} folderId - Folder ID to start from (null for root)
   * @returns {Promise<Object>} - Hierarchical folder structure
   */
  static async getFolderTree(projectId, folderId = null) {
    try {
      if (!CodeFile) CodeFile = require('../models/CodeFile');

      const contents = await this.getFolderContents(projectId, folderId);

      const tree = await Promise.all(
        contents.map(async (item) => {
          if (item.isFolder) {
            return {
              ...item,
              children: await this.getFolderTree(projectId, item._id),
            };
          }
          return item;
        })
      );

      return tree;
    } catch (error) {
      console.error('Error getting folder tree:', error);
      throw error;
    }
  }

  /**
   * Rename a folder
   * @param {string} folderId - Folder ID
   * @param {string} newName - New folder name
   * @returns {Promise<Object>} - Updated folder
   */
  static async renameFolder(folderId, newName) {
    try {
      if (!CodeFile) CodeFile = require('../models/CodeFile');

      const folder = await CodeFile.findByIdAndUpdate(
        folderId,
        { name: newName, fileName: newName },
        { new: true }
      );

      if (!folder) {
        throw new Error('Folder not found');
      }

      return folder.toObject();
    } catch (error) {
      console.error('Error renaming folder:', error);
      throw error;
    }
  }

  /**
   * Delete a folder and all its contents
   * @param {string} folderId - Folder ID
   * @returns {Promise<Object>} - Deletion result
   */
  static async deleteFolder(folderId) {
    try {
      if (!CodeFile) CodeFile = require('../models/CodeFile');

      const folder = await CodeFile.findById(folderId);

      if (!folder || !folder.isFolder) {
        throw new Error('Folder not found');
      }

      // Get all items in this folder recursively
      const allItems = await this.getAllFolderItems(folderId);

      // Delete all items
      await CodeFile.deleteMany({
        _id: { $in: allItems.map(item => item._id) },
      });

      // Delete the folder itself
      await CodeFile.findByIdAndDelete(folderId);

      return {
        success: true,
        itemsDeleted: allItems.length + 1,
        message: 'Folder and all contents deleted',
      };
    } catch (error) {
      console.error('Error deleting folder:', error);
      throw error;
    }
  }

  /**
   * Get all items in a folder recursively
   * @param {string} folderId - Folder ID
   * @returns {Promise<Array>} - All items in folder and subfolders
   */
  static async getAllFolderItems(folderId) {
    try {
      if (!CodeFile) CodeFile = require('../models/CodeFile');

      const items = await CodeFile.find({ parentFolderId: folderId }).lean();

      let allItems = [...items];

      for (const item of items) {
        if (item.isFolder) {
          const subItems = await this.getAllFolderItems(item._id);
          allItems = allItems.concat(subItems);
        }
      }

      return allItems;
    } catch (error) {
      console.error('Error getting folder items:', error);
      throw error;
    }
  }

  /**
   * Move a file or folder to a different folder
   * @param {string} itemId - File or folder ID
   * @param {string} newParentFolderId - New parent folder ID (null for root)
   * @returns {Promise<Object>} - Updated item
   */
  static async moveItem(itemId, newParentFolderId = null) {
    try {
      if (!CodeFile) CodeFile = require('../models/CodeFile');

      const item = await CodeFile.findByIdAndUpdate(
        itemId,
        { parentFolderId: newParentFolderId || null },
        { new: true }
      );

      if (!item) {
        throw new Error('Item not found');
      }

      return item.toObject();
    } catch (error) {
      console.error('Error moving item:', error);
      throw error;
    }
  }

  /**
   * Get folder statistics
   * @param {string} folderId - Folder ID
   * @returns {Promise<Object>} - Statistics object
   */
  static async getFolderStats(folderId) {
    try {
      if (!CodeFile) CodeFile = require('../models/CodeFile');

      const allItems = await this.getAllFolderItems(folderId);

      const stats = {
        totalItems: allItems.length + 1, // +1 for the folder itself
        folders: allItems.filter(i => i.isFolder).length,
        files: allItems.filter(i => !i.isFolder).length,
        totalSize: allItems.reduce((sum, i) => sum + (i.fileSize || 0), 0),
        fileTypes: {},
      };

      // Count file types
      allItems.forEach(item => {
        if (!item.isFolder) {
          const ext = item.fileName.split('.').pop();
          stats.fileTypes[ext] = (stats.fileTypes[ext] || 0) + 1;
        }
      });

      return stats;
    } catch (error) {
      console.error('Error getting folder stats:', error);
      throw error;
    }
  }

  /**
   * Construct full path for a folder
   * @param {string} projectId - Project ID
   * @param {string} folderName - Folder name
   * @param {string} parentFolderId - Parent folder ID
   * @returns {Promise<string>} - Full path
   */
  static async constructFolderPath(projectId, folderName, parentFolderId) {
    try {
      if (!CodeFile) CodeFile = require('../models/CodeFile');

      if (!parentFolderId) {
        return `/${folderName}`;
      }

      const parentFolder = await CodeFile.findById(parentFolderId);
      if (!parentFolder) {
        return `/${folderName}`;
      }

      return `${parentFolder.path || ''}/${folderName}`;
    } catch (error) {
      console.error('Error constructing path:', error);
      return `/${folderName}`;
    }
  }

  /**
   * Delete a file
   * @param {string} fileId - File ID
   * @returns {Promise<Object>} - Deletion result
   */
  static async deleteFile(fileId) {
    try {
      if (!CodeFile) CodeFile = require('../models/CodeFile');

      const file = await CodeFile.findById(fileId);

      if (!file || file.isFolder) {
        throw new Error('File not found');
      }

      // Delete the file
      await CodeFile.findByIdAndDelete(fileId);

      return {
        success: true,
        message: 'File deleted successfully',
      };
    } catch (error) {
      console.error('Error deleting file:', error);
      throw error;
    }
  }
}

module.exports = FolderManager;
