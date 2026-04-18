const socketIO = require('socket.io');
const Project = require('../models/Project');
const Activity = require('../models/Activity');

/**
 * Real-time collaboration manager for CodeBuddy
 * Handles:
 * - Live code editing sync
 * - Presence tracking (who's online)
 * - Live cursors
 * - Activity feeds
 */

// Store active sessions and user presence
const activeProjects = new Map(); // projectId -> { users: [], edits: {} }
const userSessions = new Map(); // userId -> { projectId, socketId, fileId }

/**
 * Save activity to database (BOTH Activity collection AND Project.activities)
 * This ensures data is permanently stored and easily accessible
 */
const saveActivityToDatabase = async (projectId, activityData) => {
  try {
    console.log('💾 Saving activity to database:', {
      projectId,
      actionType: activityData.actionType || activityData.type,
      userName: activityData.userName,
    });

    // 1. Save to Activity collection (for dedicated activity tracking)
    if (Activity) {
      const savedActivity = await Activity.logActivity({
        projectId,
        userId: activityData.userId,
        userName: activityData.userName,
        actionType: activityData.actionType || activityData.type,
        description: activityData.description || `${activityData.type}: ${activityData.message || ''}`,
        details: {
          fileId: activityData.fileId,
          fileName: activityData.fileName,
          commitId: activityData.commitId,
          commitMessage: activityData.message,
          filesChanged: activityData.filesChanged,
          testsPassed: activityData.testsPassed,
          testsFailed: activityData.testsFailed,
        },
      });
      console.log('✅ Activity saved to Activity collection:', savedActivity._id);
    }

    // 2. Also save to Project.activities (for backward compatibility)
    // Clean up the activity data for Project schema (remove "undefined" strings)
    const cleanActivityData = {
      type: activityData.type || activityData.actionType,
      actionType: activityData.actionType || activityData.type,
      description: activityData.description || '',
      userName: activityData.userName || 'Unknown User',
      timestamp: new Date(),
    };
    
    // Only add userId if it's a valid ObjectId (not "undefined")
    if (activityData.userId && activityData.userId !== 'undefined') {
      const mongoose = require('mongoose');
      try {
        cleanActivityData.userId = mongoose.Types.ObjectId(activityData.userId);
      } catch (e) {
        // If conversion fails, omit userId
        console.warn('⚠️ Could not convert userId to ObjectId:', activityData.userId);
      }
    }
    
    const updatedProject = await Project.findByIdAndUpdate(
      projectId,
      {
        $push: {
          activities: cleanActivityData,
        },
      },
      { new: true }
    );
    console.log('✅ Activity saved to Project.activities');
  } catch (error) {
    console.error('❌ Error saving activity to database:', error);
  }
};

const setupCollaboration = (io) => {
  io.on('connection', (socket) => {
    console.log(`👤 User connected: ${socket.id}`);

    // ============ PROJECT ROOM MANAGEMENT ============

    /**
     * Join a project workspace
     * Client emits: { projectId, userId, userName }
     */
    socket.on('join-project', (data) => {
      const { projectId, userId, userName } = data;
      const roomId = `project-${projectId}`;

      socket.join(roomId);
      userSessions.set(userId, {
        projectId,
        socketId: socket.id,
        userName,
        fileId: null,
        cursorPosition: null,
      });

      // Initialize project if not exists
      if (!activeProjects.has(projectId)) {
        activeProjects.set(projectId, {
          users: [],
          edits: {},
          activity: [],
        });
      }

      const project = activeProjects.get(projectId);
      
      // Check if user already exists in project (prevent duplicates)
      const userExists = project.users.some(u => u.userId === userId);
      if (!userExists) {
        project.users.push({ userId, userName, socketId: socket.id });
      }

      // Load historical activities from database (FRESH LOAD EVERY TIME)
      (async () => {
        try {
          // Load from Activity collection (new dedicated collection)
          // Query for activities matching projectId (as ObjectId OR string)
          const mongoose = require('mongoose');
          let query = {};
          
          if (projectId && projectId !== 'undefined') {
            // Try to match both ObjectId and string versions
            try {
              const objectId = mongoose.Types.ObjectId(projectId);
              query = { projectId: { $in: [objectId, projectId] } };
            } catch (e) {
              // If it's not a valid ObjectId, just search by string
              query = { projectId };
            }
          }
          
          const activities = await Activity.find(query)
            .sort({ createdAt: -1 })
            .limit(50)
            .lean();

          // Send to client
          socket.emit('activity-history', activities);

          console.log(`📋 Loaded ${activities.length} activities for project ${projectId}`);
        } catch (error) {
          console.error('Error loading activity history:', error);
          
          // Fallback: try loading from Project.activities
          try {
            const dbProject = await Project.findById(projectId).select('activities');
            if (dbProject && dbProject.activities) {
              socket.emit('activity-history', dbProject.activities);
            }
          } catch (fallbackError) {
            console.error('Fallback error loading activities:', fallbackError);
          }
        }
      })();

      // Save user-joined activity
      saveActivityToDatabase(projectId, {
        type: 'user-joined',
        actionType: 'USER_JOINED',
        description: `${userName} joined the project`,
        userName,
        userId,
      });

      // Notify all users in room that someone joined
      io.to(roomId).emit('user-joined', {
        userId,
        userName,
        totalUsers: project.users.length,
        timestamp: new Date(),
      });

      console.log(`📁 User ${userName} joined project ${projectId}`);
    });

    // ============ REAL-TIME CODE EDITING ============

    /**
     * Handle code changes (live sync like Google Docs)
     * Client emits: { projectId, fileId, content, changes }
     */
    socket.on('code-change', (data) => {
      const { projectId, fileId, content, delta } = data;
      const roomId = `project-${projectId}`;
      const userSession = userSessions.get(data.userId);

      if (!userSession) return;

      // Update project edit history
      const project = activeProjects.get(projectId);
      if (!project) return;

      project.edits[fileId] = {
        content,
        lastEditedBy: userSession.userName,
        lastEditedAt: new Date(),
        delta, // For conflict resolution
      };

      // Broadcast changes to all other users in room
      socket.to(roomId).emit('code-updated', {
        fileId,
        content,
        delta,
        userId: data.userId,
        userName: userSession.userName,
        timestamp: new Date(),
      });

      console.log(`✏️ Code updated in ${fileId} by ${userSession.userName}`);
    });

    // ============ LIVE PRESENCE & CURSORS ============

    /**
     * Send cursor position (for live awareness)
     * Client emits: { projectId, fileId, line, column }
     */
    socket.on('cursor-move', (data) => {
      const { projectId, fileId, line, column, userId } = data;
      const roomId = `project-${projectId}`;
      const userSession = userSessions.get(userId);

      if (!userSession) return;

      userSession.cursorPosition = { line, column, fileId };
      userSession.fileId = fileId;

      // Broadcast cursor position to others
      socket.to(roomId).emit('cursor-moved', {
        userId,
        userName: userSession.userName,
        fileId,
        line,
        column,
      });
    });

    /**
     * Get who's currently online and what they're editing
     */
    socket.on('get-presence', (projectId) => {
      const project = activeProjects.get(projectId);
      if (!project) {
        socket.emit('presence-update', []);
        return;
      }

      const presence = project.users.map(user => {
        const session = userSessions.get(user.userId);
        return {
          userId: user.userId,
          userName: user.userName,
          currentFile: session?.fileId,
          isEditing: session?.cursorPosition !== null,
        };
      });

      socket.emit('presence-update', presence);
    });

    // ============ FILE OPERATIONS ============

    /**
     * Open a file (for awareness)
     */
    socket.on('open-file', (data) => {
      const { projectId, fileId, userId } = data;
      const roomId = `project-${projectId}`;
      const userSession = userSessions.get(userId);

      if (userSession) {
        userSession.fileId = fileId;
      }

      socket.to(roomId).emit('file-opened', {
        userId,
        userName: userSession?.userName,
        fileId,
      });
    });

    /**
     * Close a file
     */
    socket.on('close-file', (data) => {
      const { projectId, fileId, userId } = data;
      const roomId = `project-${projectId}`;
      const userSession = userSessions.get(userId);

      if (userSession && userSession.fileId === fileId) {
        userSession.fileId = null;
      }

      socket.to(roomId).emit('file-closed', {
        userId,
        userName: userSession?.userName,
        fileId,
      });
    });

    // ============ CODE EXECUTION ============

    /**
     * Notify others that code is being executed
     */
    socket.on('execute-code', (data) => {
      const { projectId, fileId, userId, language } = data;
      const roomId = `project-${projectId}`;
      const userSession = userSessions.get(userId);

      socket.to(roomId).emit('code-executing', {
        userId,
        userName: userSession?.userName,
        fileId,
        language,
        timestamp: new Date(),
      });
    });

    /**
     * Share execution result with team
     */
    socket.on('execution-result', (data) => {
      const { projectId, fileId, output, success, userId, language } = data;
      const roomId = `project-${projectId}`;
      const userSession = userSessions.get(userId);

      const project = activeProjects.get(projectId);
      if (project) {
        project.activity.push({
          type: 'code-execution',
          userId,
          userName: userSession?.userName,
          fileId,
          language,
          success,
          timestamp: new Date(),
        });
      }

      socket.to(roomId).emit('shared-output', {
        userId,
        userName: userSession?.userName,
        fileId,
        output,
        success,
        language,
        timestamp: new Date(),
      });
    });

    // ============ ACTIVITY & NOTIFICATIONS ============

    /**
     * Get project activity timeline (from database)
     */
    socket.on('get-activity', async (projectId) => {
      try {
        // Get activities from database instead of memory
        const mongoose = require('mongoose');
        let query = {};
        
        if (projectId && projectId !== 'undefined') {
          // Try to match both ObjectId and string versions
          try {
            const objectId = mongoose.Types.ObjectId(projectId);
            query = { projectId: { $in: [objectId, projectId] } };
          } catch (e) {
            // If it's not a valid ObjectId, just search by string
            query = { projectId };
          }
        }
        
        const activities = await Activity.find(query)
          .sort({ createdAt: -1 })
          .limit(20)
          .lean();
        
        console.log(`📝 Sending ${activities.length} activities for project ${projectId}`);
        socket.emit('activity-history', activities); // Use 'activity-history' to match frontend listener
      } catch (error) {
        console.error('Error fetching activity:', error);
        socket.emit('activity-history', []);
      }
    });

    // ============ COMMIT TRACKING ============

    /**
     * Notify team when code is committed
     */
    socket.on('code-committed', (data) => {
      const { projectId, fileId, message, commitId, userId, userName } = data;
      const roomId = `project-${projectId}`;

      // Store in project activity (memory)
      const project = activeProjects.get(projectId);
      if (project) {
        project.activity.push({
          type: 'commit',
          actionType: 'CODE_COMMITTED',
          userId,
          userName,
          fileId,
          message,
          commitId,
          timestamp: new Date(),
        });
      }

      // Save to database (PERSISTENT)
      saveActivityToDatabase(projectId, {
        type: 'commit',
        actionType: 'CODE_COMMITTED',
        description: `Committed code: "${message}"`,
        userId,
        userName,
        fileId,
        message,
        commitId,
      });

      // Broadcast to all users in project
      io.to(roomId).emit('code-committed', {
        userId,
        userName,
        fileId,
        message,
        commitId,
        timestamp: new Date(),
      });

      console.log(`📦 ${userName} committed: "${message}"`);
    });

    // ============ FOLDER OPERATIONS ============

    /**
     * Listen for folder creation (from API route)
     */
    socket.on('folder-created', (data) => {
      // Already handled by API route broadcast
      console.log(`📁 Folder created event received`);
    });

    /**
     * Listen for folder deletion (from API route)
     */
    socket.on('folder-deleted', (data) => {
      // Already handled by API route broadcast
      console.log(`🗑️ Folder deleted event received`);
    });

    // ============ DISCONNECT ============

    socket.on('disconnect', () => {
      let projectId = null;
      let userName = null;

      // Find and remove user from sessions
      for (const [userId, session] of userSessions.entries()) {
        if (session.socketId === socket.id) {
          projectId = session.projectId;
          userName = session.userName;
          userSessions.delete(userId);
          break;
        }
      }

      if (projectId) {
        const roomId = `project-${projectId}`;
        const project = activeProjects.get(projectId);

        if (project) {
          project.users = project.users.filter(u => u.socketId !== socket.id);

          io.to(roomId).emit('user-left', {
            userName,
            totalUsers: project.users.length,
            timestamp: new Date(),
          });

          // Clean up if no more users
          if (project.users.length === 0) {
            activeProjects.delete(projectId);
          }
        }

        console.log(`👋 User ${userName} left project ${projectId}`);
      }

      console.log(`🔌 User disconnected: ${socket.id}`);
    });

    // ============ ERROR HANDLING ============

    socket.on('error', (error) => {
      console.error(`❌ Socket error for ${socket.id}:`, error);
    });
  });
};

module.exports = { setupCollaboration };
