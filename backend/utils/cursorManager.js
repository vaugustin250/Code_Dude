/**
 * Cursor Manager - Real-time cursor position tracking
 * Tracks which line/column each user is at in real-time
 */

const activeCursors = {};

/**
 * Update cursor position for user in project
 * @param {string} projectId
 * @param {string} userId
 * @param {string} userName
 * @param {string} fileId
 * @param {number} line - Line number
 * @param {number} column - Column number
 * @param {string} color - Cursor color (hex)
 */
function updateCursorPosition(projectId, userId, userName, fileId, line, column, color) {
  const key = `${projectId}_${userId}`;
  
  activeCursors[key] = {
    userId,
    userName,
    fileId,
    line,
    column,
    color,
    lastUpdate: new Date().toISOString(),
    isActive: true
  };
  
  return activeCursors[key];
}

/**
 * Get all cursors for a specific file
 * @param {string} projectId
 * @param {string} fileId
 */
function getFileCursors(projectId, fileId) {
  const cursors = {};
  
  for (const key in activeCursors) {
    const cursor = activeCursors[key];
    if (cursor.fileId === fileId && key.startsWith(`${projectId}_`)) {
      cursors[cursor.userId] = cursor;
    }
  }
  
  return cursors;
}

/**
 * Get all cursors for a project
 * @param {string} projectId
 */
function getProjectCursors(projectId) {
  const cursors = {};
  
  for (const key in activeCursors) {
    if (key.startsWith(`${projectId}_`)) {
      const cursor = activeCursors[key];
      cursors[cursor.userId] = cursor;
    }
  }
  
  return cursors;
}

/**
 * Remove cursor when user disconnects
 * @param {string} projectId
 * @param {string} userId
 */
function removeCursor(projectId, userId) {
  const key = `${projectId}_${userId}`;
  delete activeCursors[key];
}

/**
 * Remove all cursors for a project
 * @param {string} projectId
 */
function removeProjectCursors(projectId) {
  for (const key in activeCursors) {
    if (key.startsWith(`${projectId}_`)) {
      delete activeCursors[key];
    }
  }
}

/**
 * Assign unique color to cursor
 * @param {number} index - User index
 */
function getCursorColor(index) {
  const colors = [
    '#FF6B6B', // Red
    '#4ECDC4', // Teal
    '#45B7D1', // Blue
    '#FFA07A', // Light Salmon
    '#98D8C8', // Mint
    '#F7DC6F', // Yellow
    '#BB8FCE', // Purple
    '#85C1E2'  // Sky Blue
  ];
  
  return colors[index % colors.length];
}

module.exports = {
  updateCursorPosition,
  getFileCursors,
  getProjectCursors,
  removeCursor,
  removeProjectCursors,
  getCursorColor
};
