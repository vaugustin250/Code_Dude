import React, { useState, useEffect, useContext } from 'react';
import { GitCommit, ChevronDown, ChevronRight, Copy, Check, RotateCcw } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';

const CommitHistory = ({ fileId, projectId, onRevert }) => {
  const { user } = useContext(AuthContext);
  const [commits, setCommits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedCommit, setExpandedCommit] = useState(null);
  const [copied, setCopied] = useState(null);

  useEffect(() => {
    loadCommitHistory();
  }, [fileId]);

  const loadCommitHistory = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/commits/history/${fileId}`);
      setCommits(response.data.commits || []);
    } catch (error) {
      console.error('Failed to load commits:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCommitId = (commitId) => {
    navigator.clipboard.writeText(commitId);
    setCopied(commitId);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleRevert = async (commit) => {
    if (window.confirm(`Revert to: "${commit.message}"?`)) {
      try {
        const userId = user?._id || localStorage.getItem('userId');
        const userName = (user?.username || user?.email) || localStorage.getItem('userName');
        
        await api.post('/commits/revert', {
          fileId,
          commitId: commit._id,
          userId,
          userName,
        });
        loadCommitHistory();
        onRevert?.(commit.code);
      } catch (error) {
        console.error('Failed to revert:', error);
      }
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString();
  };

  const formatStats = (additions, deletions) => {
    const add = Math.max(0, additions);
    const del = Math.max(0, deletions);
    return `+${add} -${del}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-4">
        <div className="animate-spin text-blue-400">⟳</div>
        <span className="ml-2 text-sm text-gray-400">Loading commits...</span>
      </div>
    );
  }

  return (
    <div className="bg-gray-950 border border-gray-700 rounded overflow-hidden">
      {/* Header */}
      <div className="bg-gray-800 px-4 py-3 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <GitCommit size={18} className="text-purple-400" />
          <h3 className="text-white font-semibold">Commit History</h3>
          <span className="ml-auto text-xs text-gray-400">{commits.length} commits</span>
        </div>
      </div>

      {/* Commits List */}
      <div className="max-h-96 overflow-y-auto">
        {commits.length === 0 ? (
          <div className="p-4 text-center text-gray-500 text-sm">
            No commits yet. Save your first commit!
          </div>
        ) : (
          <div className="divide-y divide-gray-700">
            {commits.map((commit, index) => (
              <div key={commit._id} className="p-3 hover:bg-gray-900 transition">
                {/* Commit Header */}
                <button
                  onClick={() =>
                    setExpandedCommit(expandedCommit === commit._id ? null : commit._id)
                  }
                  className="w-full text-left flex items-start gap-2 group"
                >
                  <div className="mt-1 text-gray-500">
                    {expandedCommit === commit._id ? (
                      <ChevronDown size={16} />
                    ) : (
                      <ChevronRight size={16} />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    {/* Commit Message */}
                    <p className="text-sm font-medium text-white truncate group-hover:text-blue-400 transition">
                      {commit.isRevert && '🔄 '}
                      {commit.message}
                    </p>

                    {/* Commit Meta */}
                    <div className="flex gap-3 mt-1 text-xs text-gray-400">
                      <span>{commit.userName}</span>
                      <span>{formatDate(commit.timestamp)}</span>
                      <span className="text-green-500">{formatStats(commit.additions, commit.deletions)}</span>
                    </div>
                  </div>
                </button>

                {/* Expanded Details */}
                {expandedCommit === commit._id && (
                  <div className="mt-3 ml-6 pt-3 border-t border-gray-700 space-y-2">
                    {/* Commit Stats */}
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="bg-gray-900 p-2 rounded">
                        <p className="text-gray-500">Lines Changed</p>
                        <p className="text-white font-semibold">{commit.linesDiff}</p>
                      </div>
                      <div className="bg-gray-900 p-2 rounded">
                        <p className="text-gray-500">Additions</p>
                        <p className="text-green-400 font-semibold">+{Math.max(0, commit.additions)}</p>
                      </div>
                      <div className="bg-gray-900 p-2 rounded">
                        <p className="text-gray-500">Deletions</p>
                        <p className="text-red-400 font-semibold">-{Math.max(0, commit.deletions)}</p>
                      </div>
                    </div>

                    {/* Commit ID */}
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-gray-500">ID:</span>
                      <code className="bg-gray-900 px-2 py-1 rounded text-gray-300 flex-1 truncate">
                        {commit._id}
                      </code>
                      <button
                        onClick={() => handleCopyCommitId(commit._id)}
                        className="text-gray-500 hover:text-blue-400 transition"
                        title="Copy commit ID"
                      >
                        {copied === commit._id ? <Check size={14} /> : <Copy size={14} />}
                      </button>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => handleRevert(commit)}
                        className="flex-1 flex items-center justify-center gap-1 px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs transition"
                      >
                        <RotateCcw size={12} />
                        Revert to this
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CommitHistory;
