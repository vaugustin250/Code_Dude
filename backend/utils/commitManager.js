/**
 * Commit Manager - Handles code version control and commits
 * Allows team members to commit changes with messages and track history
 */

let Commit;
let CodeFile;

try {
  Commit = require('../models/Commit');
  CodeFile = require('../models/CodeFile');
} catch (err) {
  console.warn('Models not fully loaded yet');
}

class CommitManager {
  /**
   * Create a new commit for a file
   * @param {string} projectId - Project ID
   * @param {string} fileId - File ID
   * @param {string} userId - User ID who made the commit
   * @param {string} userName - User name
   * @param {string} code - Current code content
   * @param {string} message - Commit message
   * @param {string} previousCode - Previous code content
   * @returns {Promise<Object>} - Commit object
   */
  static async createCommit(projectId, fileId, userId, userName, code, message, previousCode = '') {
    try {
      // Reload models if needed
      if (!Commit) Commit = require('../models/Commit');
      if (!CodeFile) CodeFile = require('../models/CodeFile');

      // Calculate diff summary
      const currentLines = code.split('\n').length;
      const previousLines = previousCode.split('\n').length;
      const linesDiff = currentLines - previousLines;

      const commit = await Commit.create({
        projectId,
        fileId,
        userId,
        userName,
        message,
        code,
        previousCode,
        linesDiff,
        timestamp: new Date(),
        additions: code.length - previousCode.length,
        deletions: previousCode.length - code.length,
      });

      // Update file with latest commit info and save the new content
      // Try to update in BOTH locations: CodeFile AND Project.files
      let fileUpdated = false;
      
      if (CodeFile) {
        try {
          console.log(`🔄 Attempting to update CodeFile with _id=${fileId}`);
          const updatedFile = await CodeFile.findByIdAndUpdate(
            fileId,
            {
              content: code,
              lastCommitId: commit._id,
              lastCommitMessage: message,
              lastCommitBy: userName,
              lastCommitTime: new Date(),
            },
            { new: true }
          );
          if (updatedFile) {
            console.log(`✅ CodeFile ${fileId} updated with ${code.length} bytes`);
            fileUpdated = true;
          }
        } catch (codeFileErr) {
          console.log(`⚠️ CodeFile not found with _id=${fileId}, trying Project.files...`);
        }
      }
      
      // If CodeFile update didn't work, try Project.files
      if (!fileUpdated) {
        try {
          const Project = require('../models/Project');
          console.log(`🔄 Attempting to update Project.files with _id=${fileId}`);
          const project = await Project.findById(projectId);
          if (project) {
            const fileIndex = project.files.findIndex(f => f._id.toString() === fileId.toString());
            if (fileIndex !== -1) {
              project.files[fileIndex].content = code;
              project.files[fileIndex].lastCommitId = commit._id;
              project.files[fileIndex].lastCommitMessage = message;
              project.files[fileIndex].lastCommitBy = userName;
              project.files[fileIndex].lastCommitTime = new Date();
              await project.save();
              console.log(`✅ Project.files[${fileIndex}] updated with ${code.length} bytes`);
              fileUpdated = true;
            }
          }
        } catch (projectFileErr) {
          console.warn(`⚠️ Could not update Project.files either:`, projectFileErr.message);
        }
      }
      
      if (!fileUpdated) {
        console.warn(`⚠️ File ${fileId} not found in CodeFile or Project.files - content not saved`);
      }

      return commit.toObject();
    } catch (error) {
      console.error('Error creating commit:', error);
      throw error;
    }
  }

  /**
   * Get commit history for a file
   * @param {string} fileId - File ID
   * @param {number} limit - Number of commits to fetch
   * @returns {Promise<Array>} - Array of commits
   */
  static async getCommitHistory(fileId, limit = 50) {
    try {
      const commits = await Commit.find({ fileId })
        .sort({ timestamp: -1 })
        .limit(limit)
        .lean();

      return commits;
    } catch (error) {
      console.error('Error fetching commit history:', error);
      throw error;
    }
  }

  /**
   * Get commits by user in a project
   * @param {string} projectId - Project ID
   * @param {string} userId - User ID
   * @returns {Promise<Array>} - Array of commits
   */
  static async getUserCommits(projectId, userId) {
    try {
      const commits = await Commit.find({ projectId, userId })
        .sort({ timestamp: -1 })
        .lean();

      return commits;
    } catch (error) {
      console.error('Error fetching user commits:', error);
      throw error;
    }
  }

  /**
   * Get specific commit details
   * @param {string} commitId - Commit ID
   * @returns {Promise<Object>} - Commit object
   */
  static async getCommitDetails(commitId) {
    try {
      const commit = await Commit.findById(commitId).lean();
      return commit;
    } catch (error) {
      console.error('Error fetching commit details:', error);
      throw error;
    }
  }

  /**
   * Revert to a previous commit
   * @param {string} fileId - File ID
   * @param {string} commitId - Commit ID to revert to
   * @param {string} userId - User ID performing revert
   * @param {string} userName - User name
   * @returns {Promise<Object>} - New revert commit
   */
  static async revertToCommit(fileId, commitId, userId, userName) {
    try {
      const targetCommit = await Commit.findById(commitId);
      if (!targetCommit) {
        throw new Error('Commit not found');
      }

      // Create a new commit that reverts to the old code
      const revertCommit = await Commit.create({
        projectId: targetCommit.projectId,
        fileId,
        userId,
        userName,
        message: `Reverted to: ${targetCommit.message}`,
        code: targetCommit.code,
        previousCode: (await Commit.findOne({ fileId }).sort({ timestamp: -1 }))?.code || '',
        isRevert: true,
        revertedFromCommitId: commitId,
        timestamp: new Date(),
      });

      return revertCommit.toObject();
    } catch (error) {
      console.error('Error reverting commit:', error);
      throw error;
    }
  }

  /**
   * Get project-wide commit statistics
   * @param {string} projectId - Project ID
   * @returns {Promise<Object>} - Statistics object
   */
  static async getProjectStats(projectId) {
    try {
      const commits = await Commit.find({ projectId }).lean();
      const uniqueContributors = [...new Set(commits.map(c => c.userId))];
      const totalAdditions = commits.reduce((sum, c) => sum + Math.max(0, c.additions), 0);
      const totalDeletions = commits.reduce((sum, c) => sum + Math.max(0, c.deletions), 0);

      return {
        totalCommits: commits.length,
        totalContributors: uniqueContributors.length,
        totalAdditions,
        totalDeletions,
        lastCommit: commits[0] || null,
        commitsByUser: commits.reduce((acc, c) => {
          acc[c.userName] = (acc[c.userName] || 0) + 1;
          return acc;
        }, {}),
      };
    } catch (error) {
      console.error('Error getting project stats:', error);
      throw error;
    }
  }

  /**
   * Compare two commits
   * @param {string} commitId1 - First commit ID
   * @param {string} commitId2 - Second commit ID
   * @returns {Promise<Object>} - Diff object
   */
  static async compareCommits(commitId1, commitId2) {
    try {
      const commit1 = await Commit.findById(commitId1).lean();
      const commit2 = await Commit.findById(commitId2).lean();

      if (!commit1 || !commit2) {
        throw new Error('Commit not found');
      }

      const code1 = commit1.code.split('\n');
      const code2 = commit2.code.split('\n');

      return {
        commit1: {
          id: commit1._id,
          message: commit1.message,
          author: commit1.userName,
          timestamp: commit1.timestamp,
        },
        commit2: {
          id: commit2._id,
          message: commit2.message,
          author: commit2.userName,
          timestamp: commit2.timestamp,
        },
        additions: code2.length - code1.length,
        deletions: code1.length - code2.length,
      };
    } catch (error) {
      console.error('Error comparing commits:', error);
      throw error;
    }
  }
}

module.exports = CommitManager;
