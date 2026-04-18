/**
 * Keyboard Shortcuts Manager
 */

export const keyboardShortcuts = {
  // File operations
  'save': {
    keys: ['ctrl', 's'],
    mac: ['cmd', 's'],
    description: 'Save file',
    category: 'File',
    action: 'save-file'
  },
  'commit': {
    keys: ['ctrl', 'shift', 'c'],
    mac: ['cmd', 'shift', 'c'],
    description: 'Commit code',
    category: 'File',
    action: 'commit-code'
  },
  'open-file': {
    keys: ['ctrl', 'o'],
    mac: ['cmd', 'o'],
    description: 'Open file',
    category: 'File',
    action: 'open-file'
  },

  // Code execution
  'run-code': {
    keys: ['ctrl', 'enter'],
    mac: ['cmd', 'enter'],
    description: 'Run code',
    category: 'Execute',
    action: 'execute-code'
  },
  'run-tests': {
    keys: ['ctrl', 'shift', 't'],
    mac: ['cmd', 'shift', 't'],
    description: 'Run tests',
    category: 'Execute',
    action: 'run-tests'
  },

  // Editor
  'format-code': {
    keys: ['alt', 'shift', 'f'],
    mac: ['option', 'shift', 'f'],
    description: 'Format code',
    category: 'Editor',
    action: 'format-code'
  },
  'find': {
    keys: ['ctrl', 'f'],
    mac: ['cmd', 'f'],
    description: 'Find in file',
    category: 'Editor',
    action: 'find-in-file'
  },
  'find-replace': {
    keys: ['ctrl', 'h'],
    mac: ['cmd', 'h'],
    description: 'Find and replace',
    category: 'Editor',
    action: 'find-replace'
  },

  // Navigation
  'go-to-line': {
    keys: ['ctrl', 'g'],
    mac: ['cmd', 'g'],
    description: 'Go to line',
    category: 'Navigation',
    action: 'go-to-line'
  },
  'toggle-sidebar': {
    keys: ['ctrl', 'b'],
    mac: ['cmd', 'b'],
    description: 'Toggle sidebar',
    category: 'Navigation',
    action: 'toggle-sidebar'
  },
  'toggle-terminal': {
    keys: ['ctrl', '`'],
    mac: ['cmd', '`'],
    description: 'Toggle terminal',
    category: 'Navigation',
    action: 'toggle-terminal'
  },

  // Views
  'toggle-dark-mode': {
    keys: ['ctrl', 'shift', 'd'],
    mac: ['cmd', 'shift', 'd'],
    description: 'Toggle dark mode',
    category: 'View',
    action: 'toggle-dark-mode'
  },
  'open-command-palette': {
    keys: ['ctrl', 'shift', 'p'],
    mac: ['cmd', 'shift', 'p'],
    description: 'Open command palette',
    category: 'View',
    action: 'open-command-palette'
  },

  // Comments
  'add-comment': {
    keys: ['ctrl', '/'],
    mac: ['cmd', '/'],
    description: 'Toggle comment',
    category: 'Editor',
    action: 'toggle-comment'
  }
};

/**
 * Parse keyboard event to shortcut key
 */
export function parseKeyboardEvent(event) {
  const keys = [];
  
  if (event.ctrlKey) keys.push('ctrl');
  if (event.altKey) keys.push('alt');
  if (event.shiftKey) keys.push('shift');
  if (event.metaKey) keys.push('cmd');
  
  keys.push(event.key.toLowerCase());
  
  return keys;
}

/**
 * Check if keyboard event matches shortcut
 */
export function matchesShortcut(event, shortcutKeys) {
  const eventKeys = parseKeyboardEvent(event);
  
  // Check if all keys match
  if (eventKeys.length !== shortcutKeys.length) return false;
  
  return shortcutKeys.every(key => eventKeys.includes(key));
}

/**
 * Format shortcut for display
 */
export function formatShortcut(keys, isMac = false) {
  const separator = isMac ? ' ' : '+';
  const modifierMap = {
    'ctrl': isMac ? '⌘' : 'Ctrl',
    'cmd': '⌘',
    'alt': isMac ? '⌥' : 'Alt',
    'shift': isMac ? '⇧' : 'Shift',
    'enter': '↩',
    'tab': '⇥'
  };
  
  return keys
    .map(key => modifierMap[key] || key.toUpperCase())
    .join(separator);
}

/**
 * Get shortcut for action
 */
export function getShortcutForAction(action) {
  for (const [name, shortcut] of Object.entries(keyboardShortcuts)) {
    if (shortcut.action === action) {
      return shortcut;
    }
  }
  return null;
}

/**
 * Hook for keyboard shortcuts
 */
export function useKeyboardShortcuts(callbacks) {
  React.useEffect(() => {
    const handleKeyPress = (event) => {
      for (const [name, shortcut] of Object.entries(keyboardShortcuts)) {
        const keys = window.navigator.platform.includes('Mac')
          ? shortcut.mac
          : shortcut.keys;
        
        if (matchesShortcut(event, keys)) {
          event.preventDefault();
          
          if (callbacks[shortcut.action]) {
            callbacks[shortcut.action]();
          }
        }
      }
    };
    
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [callbacks]);
}

export default keyboardShortcuts;
