/**
 * Diff Generator - Compare code versions
 * Uses diff-match-patch or custom implementation
 */

const crypto = require('crypto');

/**
 * Generate diff between two code versions
 * @param {string} oldCode - Original code
 * @param {string} newCode - Modified code
 */
function generateDiff(oldCode, newCode) {
  const oldLines = oldCode.split('\n');
  const newLines = newCode.split('\n');
  const changes = [];
  
  let oldIndex = 0;
  let newIndex = 0;
  
  while (oldIndex < oldLines.length || newIndex < newLines.length) {
    if (oldIndex >= oldLines.length) {
      // Added line
      changes.push({
        type: 'add',
        lineNumber: newIndex + 1,
        content: newLines[newIndex],
        timestamp: new Date().toISOString()
      });
      newIndex++;
    } else if (newIndex >= newLines.length) {
      // Removed line
      changes.push({
        type: 'remove',
        lineNumber: oldIndex + 1,
        content: oldLines[oldIndex],
        timestamp: new Date().toISOString()
      });
      oldIndex++;
    } else if (oldLines[oldIndex] === newLines[newIndex]) {
      // Same line
      oldIndex++;
      newIndex++;
    } else {
      // Check for modified line
      changes.push({
        type: 'modify',
        lineNumber: oldIndex + 1,
        oldContent: oldLines[oldIndex],
        newContent: newLines[newIndex],
        timestamp: new Date().toISOString()
      });
      oldIndex++;
      newIndex++;
    }
  }
  
  return {
    changes,
    stats: {
      added: changes.filter(c => c.type === 'add').length,
      removed: changes.filter(c => c.type === 'remove').length,
      modified: changes.filter(c => c.type === 'modify').length,
      total: changes.length
    },
    hash: generateHash(newCode)
  };
}

/**
 * Generate hash for code version
 * @param {string} code
 */
function generateHash(code) {
  return crypto.createHash('sha256').update(code).digest('hex').substring(0, 8);
}

/**
 * Apply diff to code (reverse)
 * @param {string} newCode
 * @param {array} changes - Diff changes array
 */
function reverseDiff(newCode, changes) {
  let result = newCode.split('\n');
  
  // Apply changes in reverse order
  const sortedChanges = [...changes].sort((a, b) => b.lineNumber - a.lineNumber);
  
  sortedChanges.forEach(change => {
    const idx = change.lineNumber - 1;
    
    switch (change.type) {
      case 'add':
        result.splice(idx, 1);
        break;
      case 'remove':
        result.splice(idx, 0, change.content);
        break;
      case 'modify':
        result[idx] = change.oldContent;
        break;
    }
  });
  
  return result.join('\n');
}

/**
 * Detect merge conflicts
 * @param {string} baseCode - Original code
 * @param {string} version1 - First user's changes
 * @param {string} version2 - Second user's changes
 */
function detectConflicts(baseCode, version1, version2) {
  const diff1 = generateDiff(baseCode, version1);
  const diff2 = generateDiff(baseCode, version2);
  
  const conflicts = [];
  
  diff1.changes.forEach(change1 => {
    diff2.changes.forEach(change2 => {
      // Check if changes overlap or conflict
      if (
        Math.abs(change1.lineNumber - change2.lineNumber) <= 3 &&
        change1.type !== 'add' &&
        change2.type !== 'add'
      ) {
        conflicts.push({
          lineNumber: change1.lineNumber,
          user1: change1,
          user2: change2,
          severity: 'high'
        });
      }
    });
  });
  
  return {
    hasConflicts: conflicts.length > 0,
    conflicts,
    count: conflicts.length
  };
}

/**
 * Merge two code versions intelligently
 * @param {string} baseCode
 * @param {string} version1
 * @param {string} version2
 */
function mergeVersions(baseCode, version1, version2) {
  const conflicts = detectConflicts(baseCode, version1, version2);
  
  if (!conflicts.hasConflicts) {
    // Auto-merge possible
    const diff1 = generateDiff(baseCode, version1);
    const diff2 = generateDiff(baseCode, version2);
    
    let merged = baseCode.split('\n');
    
    // Apply non-conflicting changes
    const sortedChanges = [
      ...diff1.changes,
      ...diff2.changes
    ].filter((change, index, self) => 
      self.findIndex(c => c.lineNumber === change.lineNumber) === index
    ).sort((a, b) => b.lineNumber - a.lineNumber);
    
    sortedChanges.forEach(change => {
      const idx = change.lineNumber - 1;
      if (change.type === 'add') {
        merged.splice(idx, 0, change.content);
      } else if (change.type === 'remove') {
        merged.splice(idx, 1);
      } else if (change.type === 'modify') {
        merged[idx] = change.newContent;
      }
    });
    
    return {
      success: true,
      mergedCode: merged.join('\n'),
      conflicts: []
    };
  } else {
    // Manual merge required
    return {
      success: false,
      conflicts: conflicts.conflicts,
      message: `${conflicts.count} conflict(s) detected. Manual merge required.`
    };
  }
}

module.exports = {
  generateDiff,
  generateHash,
  reverseDiff,
  detectConflicts,
  mergeVersions
};
