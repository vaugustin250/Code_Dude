import React, { useState, useContext } from 'react';
import { FolderPlus, X, AlertCircle, Loader } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';

const FolderDialog = ({ isOpen, onClose, onFolderCreated, projectId, parentFolderId }) => {
  const { user } = useContext(AuthContext);
  const [folderName, setFolderName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreateFolder = async (e) => {
    e.preventDefault();

    if (!folderName.trim()) {
      setError('Folder name cannot be empty');
      return;
    }

    // Validate folder name - allow more characters
    if (!/^[a-zA-Z0-9_\-. ]+$/.test(folderName.trim())) {
      setError('Folder name can only contain letters, numbers, hyphens, underscores, dots, and spaces');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const userId = user?._id || localStorage.getItem('userId');
      const userName = (user?.username || user?.email) || localStorage.getItem('userName');

      const response = await api.post('/folders/create', {
        projectId,
        folderName: folderName.trim(),
        parentFolderId: parentFolderId || null,
        userId,
        userName,
      });

      if (response.data.success) {
        onFolderCreated?.(response.data.folder);
        setFolderName('');
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create folder');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-lg w-full max-w-md shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <div className="flex items-center gap-2">
            <FolderPlus size={20} className="text-blue-400" />
            <h2 className="text-lg font-bold text-white">New Folder</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleCreateFolder} className="p-4 space-y-4">
          {/* Error Message */}
          {error && (
            <div className="bg-red-900 border border-red-700 rounded p-3 flex gap-2">
              <AlertCircle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-200">{error}</p>
            </div>
          )}

          {/* Folder Name Input */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Folder Name
            </label>
            <input
              type="text"
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              placeholder="e.g., components, utils, src"
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
              disabled={loading}
              autoFocus
            />
            <p className="mt-2 text-xs text-gray-400">
              Allowed: letters, numbers, hyphens (-), underscores (_), dots (.), spaces
            </p>
          </div>

          {/* Info */}
          <div className="bg-gray-800 border border-gray-700 rounded p-3 text-xs text-gray-300 space-y-1">
            <p>📁 Organize your project files in folders</p>
            <p>🔄 Move files between folders anytime</p>
            <p>📊 Track folder statistics</p>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded font-medium transition disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !folderName.trim()}
              className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader size={16} className="animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <FolderPlus size={16} />
                  Create
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FolderDialog;
