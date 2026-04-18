/**
 * Keyboard Shortcuts Reference Component
 */

import React, { useState } from 'react';
import {
  keyboardShortcuts,
  formatShortcut
} from '../utils/keyboardShortcuts';

export const KeyboardShortcutsModal = ({ isOpen, onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const isMac = window.navigator.platform.includes('Mac');

  // Group shortcuts by category
  const groupedShortcuts = Object.entries(keyboardShortcuts).reduce(
    (acc, [name, shortcut]) => {
      if (!acc[shortcut.category]) {
        acc[shortcut.category] = [];
      }
      acc[shortcut.category].push({ name, ...shortcut });
      return acc;
    },
    {}
  );

  // Filter shortcuts
  const filteredGroups = Object.entries(groupedShortcuts).reduce(
    (acc, [category, shortcuts]) => {
      const filtered = shortcuts.filter(s =>
        s.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.action.toLowerCase().includes(searchTerm.toLowerCase())
      );
      if (filtered.length > 0) {
        acc[category] = filtered;
      }
      return acc;
    },
    {}
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold">Keyboard Shortcuts</h2>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 transition"
            >
              ✕
            </button>
          </div>
          <p className="text-blue-100">
            {isMac ? 'macOS' : 'Windows'} shortcuts
          </p>
        </div>

        {/* Search */}
        <div className="p-4 border-b dark:border-gray-700">
          <input
            type="text"
            placeholder="Search shortcuts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border dark:border-gray-600 bg-gray-50 dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Shortcuts List */}
        <div className="overflow-y-auto flex-1 p-6">
          {Object.entries(filteredGroups).length === 0 ? (
            <div className="text-center text-gray-500 dark:text-gray-400 py-8">
              No shortcuts found matching "{searchTerm}"
            </div>
          ) : (
            Object.entries(filteredGroups).map(([category, shortcuts]) => (
              <div key={category} className="mb-8">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 pb-2 border-b dark:border-gray-700">
                  {category}
                </h3>
                <div className="space-y-3">
                  {shortcuts.map((shortcut) => {
                    const keys = isMac
                      ? shortcut.mac
                      : shortcut.keys;
                    const displayKeys = formatShortcut(keys, isMac);

                    return (
                      <div
                        key={shortcut.name}
                        className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                      >
                        <span className="text-gray-700 dark:text-gray-300">
                          {shortcut.description}
                        </span>
                        <kbd className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded font-mono text-sm border border-gray-300 dark:border-gray-600">
                          {displayKeys}
                        </kbd>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 dark:bg-gray-800 border-t dark:border-gray-700 p-4">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default KeyboardShortcutsModal;
