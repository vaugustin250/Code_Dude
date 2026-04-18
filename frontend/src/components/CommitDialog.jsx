import React, { useState, useContext } from 'react';
import { X, GitCommit, AlertCircle } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';

const CommitDialog = ({ isOpen, onClose, onCommitSuccess, fileId, projectId, currentCode, previousCode, notifyCommit }) => {
  const { user } = useContext(AuthContext);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [charCount, setCharCount] = useState(0);

  const MAX_MESSAGE_LENGTH = 500;

  const handleMessageChange = (e) => {
    const text = e.target.value;
    if (text.length <= MAX_MESSAGE_LENGTH) {
      setMessage(text);
      setCharCount(text.length);
    }
  };

  const handleCommit = async (e) => {
    e.preventDefault();
    
    if (!message.trim()) {
      setError('Commit message cannot be empty');
      return;
    }

    try {
      setLoading(true);
      setError('');

      // Get user from AuthContext first, fallback to localStorage
      const userId = user?._id || localStorage.getItem('userId');
      const userName = (user?.username || user?.email) || localStorage.getItem('userName');

      // Validate all required fields
      if (!projectId || !fileId) {
        setError('Project or file information is missing');
        setLoading(false);
        return;
      }

      if (!userId || !userName) {
        setError('User information not found. Please log in again.');
        setLoading(false);
        return;
      }

      if (!currentCode && currentCode !== '') {
        setError('No code to commit');
        setLoading(false);
        return;
      }

      const response = await api.post('/commits/create', {
        projectId,
        fileId,
        userId,
        userName,
        code: currentCode || '',
        message: message.trim(),
        previousCode: previousCode || '',
      });

      if (response.data.success) {
        // Notify team about the commit
        console.log('Commit successful! Calling notifyCommit with:', {
          fileId,
          message: message.trim(),
          commitId: response.data.commit._id,
        });
        notifyCommit?.(fileId, message.trim(), response.data.commit._id);
        
        onCommitSuccess?.(response.data.commit);
        setMessage('');
        setCharCount(0);
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create commit');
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
            <GitCommit size={20} className="text-purple-400" />
            <h2 className="text-lg font-bold text-white">Create Commit</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleCommit} className="p-4 space-y-4">
          {/* Error Message */}
          {error && (
            <div className="bg-red-900 border border-red-700 rounded p-3 flex gap-2">
              <AlertCircle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-200">{error}</p>
            </div>
          )}

          {/* Message Input */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Commit Message
            </label>
            <textarea
              value={message}
              onChange={handleMessageChange}
              placeholder="Describe your changes..."
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none resize-none"
              rows="4"
              maxLength={MAX_MESSAGE_LENGTH}
            />
            <div className="mt-2 flex justify-between items-center text-xs text-gray-400">
              <span>Changes will be saved permanently</span>
              <span>{charCount}/{MAX_MESSAGE_LENGTH}</span>
            </div>
          </div>

          {/* Info */}
          <div className="bg-gray-800 border border-gray-700 rounded p-3 text-xs text-gray-300 space-y-1">
            <p>✓ Code will be saved to version history</p>
            <p>✓ All team members can see this commit</p>
            <p>✓ You can revert to any previous commit</p>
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
              disabled={loading || !message.trim()}
              className="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded font-medium transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="animate-spin">⟳</span>
                  Creating...
                </>
              ) : (
                <>
                  <GitCommit size={16} />
                  Commit
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CommitDialog;
