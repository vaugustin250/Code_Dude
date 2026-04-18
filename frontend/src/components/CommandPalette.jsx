/**
 * Command Palette - Execute any command in the IDE
 */

import React, { useState, useEffect, useRef } from 'react';

const commandsList = [
  // File operations
  {
    id: 'new-file',
    name: 'New File',
    category: 'File',
    description: 'Create a new file',
    shortcut: 'Ctrl+N'
  },
  {
    id: 'save-file',
    name: 'Save File',
    category: 'File',
    description: 'Save current file',
    shortcut: 'Ctrl+S'
  },
  {
    id: 'open-file',
    name: 'Open File',
    category: 'File',
    description: 'Open a file',
    shortcut: 'Ctrl+O'
  },
  
  // Code operations
  {
    id: 'execute-code',
    name: 'Execute Code',
    category: 'Code',
    description: 'Run the code',
    shortcut: 'Ctrl+Enter'
  },
  {
    id: 'format-code',
    name: 'Format Code',
    category: 'Code',
    description: 'Format current file',
    shortcut: 'Alt+Shift+F'
  },
  {
    id: 'lint-code',
    name: 'Lint Code',
    category: 'Code',
    description: 'Analyze code for issues',
    shortcut: 'Ctrl+Shift+L'
  },
  {
    id: 'commit-code',
    name: 'Commit Code',
    category: 'Code',
    description: 'Save changes with commit',
    shortcut: 'Ctrl+Shift+C'
  },
  
  // Testing
  {
    id: 'run-tests',
    name: 'Run Tests',
    category: 'Testing',
    description: 'Run test suite',
    shortcut: 'Ctrl+Shift+T'
  },
  
  // Navigation
  {
    id: 'go-to-line',
    name: 'Go to Line',
    category: 'Navigation',
    description: 'Jump to specific line',
    shortcut: 'Ctrl+G'
  },
  {
    id: 'find',
    name: 'Find',
    category: 'Navigation',
    description: 'Find in file',
    shortcut: 'Ctrl+F'
  },
  {
    id: 'find-replace',
    name: 'Find and Replace',
    category: 'Navigation',
    description: 'Find and replace text',
    shortcut: 'Ctrl+H'
  },
  
  // View
  {
    id: 'toggle-dark-mode',
    name: 'Toggle Dark Mode',
    category: 'View',
    description: 'Switch theme',
    shortcut: 'Ctrl+Shift+D'
  },
  {
    id: 'toggle-sidebar',
    name: 'Toggle Sidebar',
    category: 'View',
    description: 'Show/hide sidebar',
    shortcut: 'Ctrl+B'
  },
  {
    id: 'toggle-terminal',
    name: 'Toggle Terminal',
    category: 'View',
    description: 'Show/hide terminal',
    shortcut: 'Ctrl+`'
  },
  {
    id: 'toggle-activity',
    name: 'Toggle Activity Panel',
    category: 'View',
    description: 'Show/hide activity panel'
  }
];

export const CommandPalette = ({ isOpen, onClose, onCommand }) => {
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Filter commands
  const filteredCommands = commandsList.filter(cmd =>
    cmd.name.toLowerCase().includes(search.toLowerCase()) ||
    cmd.description.toLowerCase().includes(search.toLowerCase())
  );

  // Group by category
  const groupedCommands = filteredCommands.reduce((acc, cmd) => {
    if (!acc[cmd.category]) acc[cmd.category] = [];
    acc[cmd.category].push(cmd);
    return acc;
  }, {});

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % filteredCommands.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + filteredCommands.length) % filteredCommands.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredCommands[selectedIndex]) {
        handleSelectCommand(filteredCommands[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  const handleSelectCommand = (cmd) => {
    onCommand(cmd.id);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center pt-20 z-50">
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-2xl w-full max-w-2xl overflow-hidden">
        {/* Search Input */}
        <div className="p-4 border-b dark:border-gray-700">
          <input
            ref={inputRef}
            type="text"
            placeholder="Search commands..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            className="w-full px-4 py-2 bg-transparent text-gray-800 dark:text-white text-lg focus:outline-none"
          />
        </div>

        {/* Commands List */}
        <div className="max-h-[400px] overflow-y-auto">
          {Object.keys(groupedCommands).length === 0 ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              No commands found
            </div>
          ) : (
            Object.entries(groupedCommands).map(([category, commands]) => (
              <div key={category}>
                <div className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-sm font-semibold text-gray-600 dark:text-gray-400 sticky top-0">
                  {category}
                </div>
                {commands.map((cmd, idx) => {
                  const globalIdx = filteredCommands.findIndex(c => c.id === cmd.id);
                  const isSelected = selectedIndex === globalIdx;

                  return (
                    <div
                      key={cmd.id}
                      onClick={() => handleSelectCommand(cmd)}
                      className={`px-4 py-3 cursor-pointer transition ${
                        isSelected
                          ? 'bg-blue-600 text-white'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-900 dark:text-gray-100'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-medium">{cmd.name}</p>
                          <p className={`text-sm ${
                            isSelected ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'
                          }`}>
                            {cmd.description}
                          </p>
                        </div>
                        {cmd.shortcut && (
                          <kbd className={`px-2 py-1 rounded text-xs font-mono ${
                            isSelected
                              ? 'bg-blue-700 text-blue-100'
                              : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                          }`}>
                            {cmd.shortcut}
                          </kbd>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800 border-t dark:border-gray-700 text-sm text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-4">
            <span>↑↓ Navigate</span>
            <span>⏎ Select</span>
            <span>Esc Close</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
