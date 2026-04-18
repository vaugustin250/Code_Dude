/**
 * Typing Indicators Manager
 */

const typingUsers = {};

/**
 * Start typing indicator
 */
function startTyping(projectId, userId, userName, fileId) {
  const key = `${projectId}_${userId}`;
  
  typingUsers[key] = {
    userId,
    userName,
    fileId,
    startedAt: new Date().toISOString(),
    isActive: true
  };
  
  // Auto-timeout after 3 seconds of inactivity
  setTimeout(() => {
    if (typingUsers[key]) {
      delete typingUsers[key];
    }
  }, 3000);
  
  return typingUsers[key];
}

/**
 * Stop typing indicator
 */
function stopTyping(projectId, userId) {
  const key = `${projectId}_${userId}`;
  delete typingUsers[key];
}

/**
 * Get typing users in file
 */
function getTypingUsersInFile(projectId, fileId) {
  const typing = [];
  
  for (const key in typingUsers) {
    if (key.startsWith(`${projectId}_`)) {
      const user = typingUsers[key];
      if (user.fileId === fileId && user.isActive) {
        typing.push(user);
      }
    }
  }
  
  return typing;
}

/**
 * Get all typing users in project
 */
function getProjectTypingUsers(projectId) {
  const typing = [];
  
  for (const key in typingUsers) {
    if (key.startsWith(`${projectId}_`)) {
      const user = typingUsers[key];
      if (user.isActive) {
        typing.push(user);
      }
    }
  }
  
  return typing;
}

/**
 * Clear typing indicators for project
 */
function clearProjectTyping(projectId) {
  for (const key in typingUsers) {
    if (key.startsWith(`${projectId}_`)) {
      delete typingUsers[key];
    }
  }
}

module.exports = {
  startTyping,
  stopTyping,
  getTypingUsersInFile,
  getProjectTypingUsers,
  clearProjectTyping
};
