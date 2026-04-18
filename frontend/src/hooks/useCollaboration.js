import { useEffect, useState, useRef } from 'react';
import io from 'socket.io-client';

/**
 * Hook for real-time collaboration features
 * Manages WebSocket connection and collaboration events
 */
const useCollaboration = (projectId, userId, userName) => {
  const socketRef = useRef(null);
  const [teamPresence, setTeamPresence] = useState([]);
  const [activityFeed, setActivityFeed] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [executingUsers, setExecutingUsers] = useState([]);

  useEffect(() => {
    if (!projectId || !userId) return;

    // Connect to WebSocket server
    const socket = io(import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000', {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 10,        // Increased from 5
      transports: ['websocket', 'polling'],
      forceNew: false,                 // Reuse connection if available
      autoConnect: true,
      secure: false,                   // Set to true if using HTTPS
    });

    socketRef.current = socket;

    // ============ CONNECTION ============

    socket.on('connect', () => {
      console.log('✅ Connected to collaboration server');
      setIsConnected(true);

      // Join project room
      socket.emit('join-project', {
        projectId,
        userId,
        userName,
      });

      // Request current activity and presence
      socket.emit('get-activity', projectId);
      socket.emit('get-presence', projectId);
    });

    socket.on('disconnect', () => {
      console.log('❌ Disconnected from collaboration server');
      setIsConnected(false);
    });

    // ============ PRESENCE & TEAM AWARENESS ============

    socket.on('user-joined', (data) => {
      console.log(`👤 ${data.userName} joined the project`);
      const newActivity = {
        type: 'user-joined',
        actionType: 'USER_JOINED',
        userName: data.userName,
        description: `${data.userName} joined the project`,
        timestamp: new Date().toISOString(),
      };
      
      setActivityFeed(prev => {
        // Check if this activity already exists (avoid duplicates from real-time events + history)
        const isDuplicate = prev.some(
          a => a.type === 'user-joined' && 
               a.userName === data.userName && 
               Math.abs(new Date(a.timestamp) - new Date(newActivity.timestamp)) < 1000 // Within 1 second
        );
        
        if (isDuplicate) {
          console.log('⚠️ Duplicate user-joined activity detected, skipping');
          return prev;
        }
        
        return [newActivity, ...prev];
      });
      updatePresence();
    });

    socket.on('user-left', (data) => {
      console.log(`👋 ${data.userName} left the project`);
      const newActivity = {
        type: 'user-left',
        actionType: 'USER_LEFT',
        userName: data.userName,
        description: `${data.userName} left the project`,
        timestamp: new Date().toISOString(),
      };
      
      setActivityFeed(prev => {
        // Check if this activity already exists
        const isDuplicate = prev.some(
          a => a.type === 'user-left' && 
               a.userName === data.userName && 
               Math.abs(new Date(a.timestamp) - new Date(newActivity.timestamp)) < 1000
        );
        
        if (isDuplicate) {
          console.log('⚠️ Duplicate user-left activity detected, skipping');
          return prev;
        }
        
        return [newActivity, ...prev];
      });
      updatePresence();
    });

    socket.on('presence-update', (presence) => {
      setTeamPresence(presence);
    });

    // ============ ACTIVITY HISTORY ============

    socket.on('activity-history', (activities) => {
      console.log('📜 Loaded activity history:', activities.length, 'activities');
      // Set activities with proper ISO timestamps and deduplicate
      const newActivities = activities
        .map(activity => ({
          ...activity,
          timestamp: activity.timestamp ? new Date(activity.timestamp).toISOString() : activity.createdAt ? new Date(activity.createdAt).toISOString() : new Date().toISOString(),
          createdAt: activity.createdAt || activity.timestamp,
        }))
        .sort((a, b) => new Date(b.timestamp || b.createdAt) - new Date(a.timestamp || a.createdAt)); // Most recent first
      
      setActivityFeed(prev => {
        // Create a set of existing activity IDs to avoid duplicates - use MongoDB _id as primary identifier
        const existingIds = new Set();
        prev.forEach(a => {
          if (a._id) {
            existingIds.add(a._id.toString());
          }
        });
        
        // Filter out activities that already exist by _id
        const uniqueNewActivities = newActivities.filter(a => {
          if (a._id) {
            return !existingIds.has(a._id.toString());
          }
          return true; // Include non-DB activities (real-time events)
        });
        
        // Combine and sort - limit to 100 most recent to prevent memory issues
        const combined = [...prev, ...uniqueNewActivities]
          .sort((a, b) => new Date(b.timestamp || b.createdAt) - new Date(a.timestamp || a.createdAt))
          .slice(0, 100);
        
        return combined;
      });
    });

    // ============ LIVE CURSORS ============

    socket.on('cursor-moved', (data) => {
      // Update UI to show other user's cursor position
      // This can be displayed as a colored cursor in the editor
      console.log(`🖱️ ${data.userName} is at line ${data.line}`);
    });

    socket.on('file-opened', (data) => {
      console.log(`📁 ${data.userName} opened ${data.fileId}`);
      setActivityFeed(prev => [
        {
          type: 'file-opened',
          userName: data.userName,
          fileId: data.fileId,
          timestamp: new Date().toISOString(),
        },
        ...prev,
      ]);
    });

    socket.on('file-closed', (data) => {
      console.log(`📁 ${data.userName} closed ${data.fileId}`);
      setActivityFeed(prev => [
        {
          type: 'file-closed',
          userName: data.userName,
          fileId: data.fileId,
          timestamp: new Date().toISOString(),
        },
        ...prev,
      ]);
    });

    // ============ CODE EXECUTION ============

    socket.on('code-executing', (data) => {
      console.log(`⚡ ${data.userName} is running ${data.language} code`);
      setExecutingUsers(prev => [...prev, data.userId]);
    });

    socket.on('shared-output', (data) => {
      console.log(`📤 ${data.userName} shared output:`, data.output);
      setExecutingUsers(prev => prev.filter(id => id !== data.userId));

      // Add to activity feed
      setActivityFeed(prev => [
        {
          type: 'execution',
          userName: data.userName,
          fileId: data.fileId,
          language: data.language,
          success: data.success,
          timestamp: data.timestamp,
        },
        ...prev,
      ]);
    });

    // ============ ACTIVITY FEED ============
    // NOTE: 'activity-feed' event removed as it was causing duplicate activities.
    // Use 'activity-history' for initial load and individual event handlers for real-time updates.

    // ============ CODE CHANGES ============

    socket.on('code-change', (data) => {
      // Track code changes in activity feed
      setActivityFeed(prev => [
        {
          type: 'code-change',
          userName: data.userName,
          fileId: data.fileId,
          timestamp: new Date().toISOString(),
        },
        ...prev,
      ]);

      // Also dispatch event for CodeEditor to listen
      window.dispatchEvent(
        new CustomEvent('remote-code-change', {
          detail: data,
        })
      );
    });

    socket.on('code-updated', (data) => {
      // This will be handled by the CodeEditor component
      // Emit custom event for editor to listen
      window.dispatchEvent(
        new CustomEvent('remote-code-change', {
          detail: data,
        })
      );
    });

    // ============ COMMIT TRACKING ============

    socket.on('code-committed', (data) => {
      console.log(`📦 Received commit event:`, data);
      console.log(`📝 ${data.userName} created a commit: ${data.message}`);
      setActivityFeed(prev => {
        const newActivity = {
          type: 'commit',
          actionType: 'CODE_COMMITTED',
          userName: data.userName,
          description: `Committed: "${data.message}"`,
          message: data.message,
          commitId: data.commitId,
          fileId: data.fileId,
          timestamp: new Date().toISOString(),
        };
        
        // Check for duplicates - commits might come from both real-time and history
        const isDuplicate = prev.some(
          a => a.commitId === data.commitId ||
               (a.type === 'commit' && 
                a.userName === data.userName &&
                a.message === data.message &&
                Math.abs(new Date(a.timestamp) - new Date(newActivity.timestamp)) < 1000)
        );
        
        if (isDuplicate) {
          console.log('⚠️ Duplicate commit activity detected, skipping');
          return prev;
        }
        
        console.log('Adding commit to activity feed:', newActivity);
        return [newActivity, ...prev];
      });
    });

    // ============ FOLDER OPERATIONS ============

    socket.on('folder-created', (data) => {
      console.log(`📁 Folder created:`, data);
      setActivityFeed(prev => {
        const newActivity = {
          type: 'folder-created',
          actionType: 'FOLDER_CREATED',
          userName: data.userName,
          folderName: data.folderName,
          folderId: data.folderId,
          description: `Created folder: "${data.folderName}"`,
          timestamp: new Date().toISOString(),
        };
        
        // Check for duplicates
        const isDuplicate = prev.some(
          a => a.folderId === data.folderId ||
               (a.type === 'folder-created' &&
                a.userName === data.userName &&
                a.folderName === data.folderName &&
                Math.abs(new Date(a.timestamp) - new Date(newActivity.timestamp)) < 1000)
        );
        
        if (isDuplicate) {
          console.log('⚠️ Duplicate folder-created activity detected, skipping');
          return prev;
        }
        
        return [newActivity, ...prev];
      });
    });

    socket.on('folder-deleted', (data) => {
      console.log(`🗑️ Folder deleted:`, data);
      setActivityFeed(prev => {
        const newActivity = {
          type: 'folder-deleted',
          actionType: 'FOLDER_DELETED',
          userName: data.userName,
          folderName: data.folderName,
          folderId: data.folderId,
          description: `Deleted folder: "${data.folderName}"`,
          timestamp: new Date().toISOString(),
        };
        
        // Check for duplicates
        const isDuplicate = prev.some(
          a => a.folderId === data.folderId ||
               (a.type === 'folder-deleted' &&
                a.userName === data.userName &&
                a.folderName === data.folderName &&
                Math.abs(new Date(a.timestamp) - new Date(newActivity.timestamp)) < 1000)
        );
        
        if (isDuplicate) {
          console.log('⚠️ Duplicate folder-deleted activity detected, skipping');
          return prev;
        }
        
        return [newActivity, ...prev];
      });
    });

    // Cleanup on unmount
    return () => {
      socket.disconnect();
    };
  }, [projectId, userId, userName]);

  // ============ PUBLIC METHODS ============

  const updatePresence = () => {
    if (socketRef.current) {
      socketRef.current.emit('get-presence', projectId);
    }
  };

  const notifyCodeChange = (fileId, content, delta) => {
    if (socketRef.current) {
      socketRef.current.emit('code-change', {
        projectId,
        fileId,
        content,
        delta,
        userId,
      });
    }
  };

  const notifyCursorMove = (fileId, line, column) => {
    if (socketRef.current) {
      socketRef.current.emit('cursor-move', {
        projectId,
        fileId,
        line,
        column,
        userId,
      });
    }
  };

  const notifyFileOpen = (fileId) => {
    if (socketRef.current) {
      socketRef.current.emit('open-file', {
        projectId,
        fileId,
        userId,
      });
    }
  };

  const notifyFileClose = (fileId) => {
    if (socketRef.current) {
      socketRef.current.emit('close-file', {
        projectId,
        fileId,
        userId,
      });
    }
  };

  const notifyCodeExecution = (fileId, language) => {
    if (socketRef.current) {
      socketRef.current.emit('execute-code', {
        projectId,
        fileId,
        userId,
        language,
      });
    }
  };

  const shareExecutionResult = (fileId, output, success, language) => {
    if (socketRef.current) {
      socketRef.current.emit('execution-result', {
        projectId,
        fileId,
        output,
        success,
        userId,
        language,
      });
    }
  };

  const notifyCommit = (fileId, message, commitId) => {
    console.log('📦 notifyCommit called with:', { fileId, message, commitId, projectId });
    if (socketRef.current) {
      console.log('Emitting code-committed event...');
      socketRef.current.emit('code-committed', {
        projectId,
        fileId,
        message,
        commitId,
        userId,
        userName,
        timestamp: new Date(),
      });
    } else {
      console.error('Socket not connected! socketRef.current is:', socketRef.current);
    }
  };

  return {
    isConnected,
    teamPresence,
    activityFeed,
    executingUsers,
    notifyCodeChange,
    notifyCursorMove,
    notifyFileOpen,
    notifyFileClose,
    notifyCodeExecution,
    shareExecutionResult,
    notifyCommit,
    socket: socketRef.current,
  };
};

export default useCollaboration;
