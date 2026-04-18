import React, { useState, useEffect } from 'react';
import { Plus, GitBranch, Trash2, Settings, Check } from 'lucide-react';

const BranchManager = ({ projectId }) => {
  const [branches, setBranches] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newBranch, setNewBranch] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedBranch, setSelectedBranch] = useState(null);
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchBranches();
  }, [projectId]);

  const fetchBranches = async () => {
    try {
      const response = await fetch(`/api/branches/${projectId}/branches`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setBranches(data.branches);
      }
    } catch (err) {
      console.error('Error fetching branches:', err);
    }
  };

  const createBranch = async () => {
    if (!newBranch.name.trim()) {
      setError('Branch name is required');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/branches/${projectId}/branches`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newBranch)
      });

      if (response.ok) {
        const data = await response.json();
        setBranches([...branches, data.branch]);
        setNewBranch({ name: '', description: '' });
        setShowCreateModal(false);
        setError('');
      } else {
        const errorData = await response.json();
        setError(errorData.message);
      }
    } catch (err) {
      setError('Error creating branch: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteBranch = async (branchId, branchName) => {
    if (branches.find(b => b._id === branchId)?.isDefault) {
      setError('Cannot delete default branch');
      return;
    }

    if (!window.confirm(`Delete branch "${branchName}"?`)) return;

    try {
      const response = await fetch(`/api/branches/${projectId}/branches/${branchId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        setBranches(branches.filter(b => b._id !== branchId));
      } else {
        const errorData = await response.json();
        setError(errorData.message);
      }
    } catch (err) {
      setError('Error deleting branch: ' + err.message);
    }
  };

  const setDefaultBranch = async (branchId) => {
    try {
      const response = await fetch(`/api/branches/${projectId}/branches/${branchId}/set-default`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setBranches(branches.map(b => ({
          ...b,
          isDefault: b._id === branchId
        })));
      }
    } catch (err) {
      setError('Error setting default branch: ' + err.message);
    }
  };

  return (
    <div className="p-6 bg-gray-900 rounded-lg">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <GitBranch className="w-6 h-6 text-blue-400" />
          <h2 className="text-2xl font-bold text-white">Branches</h2>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
        >
          <Plus className="w-4 h-4" />
          New Branch
        </button>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-900 text-red-200 rounded-lg">
          {error}
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-6 rounded-lg w-96">
            <h3 className="text-xl font-bold text-white mb-4">Create New Branch</h3>
            
            <div className="mb-4">
              <label className="block text-gray-300 mb-2">Branch Name</label>
              <input
                type="text"
                placeholder="feature/new-feature or bugfix/issue-123"
                value={newBranch.name}
                onChange={(e) => setNewBranch({ ...newBranch, name: e.target.value })}
                className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:outline-none focus:border-blue-500"
              />
              <p className="text-xs text-gray-400 mt-1">Use / for branch categories (feature/*, bugfix/*, hotfix/*)</p>
            </div>

            <div className="mb-4">
              <label className="block text-gray-300 mb-2">Description (optional)</label>
              <textarea
                value={newBranch.description}
                onChange={(e) => setNewBranch({ ...newBranch, description: e.target.value })}
                className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:outline-none focus:border-blue-500"
                rows="3"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={createBranch}
                disabled={loading}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition disabled:opacity-50"
              >
                {loading ? 'Creating...' : 'Create'}
              </button>
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Branch List */}
      <div className="space-y-2">
        {branches.length === 0 ? (
          <p className="text-gray-400 py-8 text-center">No branches yet. Create one to get started!</p>
        ) : (
          branches.map(branch => (
            <div
              key={branch._id}
              className="bg-gray-800 p-4 rounded-lg border border-gray-700 hover:border-gray-600 transition"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <GitBranch className="w-4 h-4 text-blue-400" />
                    <span className="font-mono font-semibold text-white">{branch.name}</span>
                    {branch.isDefault && (
                      <span className="px-2 py-1 bg-green-900 text-green-200 text-xs rounded">
                        default
                      </span>
                    )}
                    {branch.isProtected && (
                      <span className="px-2 py-1 bg-orange-900 text-orange-200 text-xs rounded">
                        protected
                      </span>
                    )}
                  </div>
                  {branch.description && (
                    <p className="text-sm text-gray-400 mt-1">{branch.description}</p>
                  )}
                  <div className="text-xs text-gray-500 mt-1">
                    Created {new Date(branch.createdAt).toLocaleDateString()} • 
                    Latest commit: {branch.latestCommitMessage ? branch.latestCommitMessage.substring(0, 40) : 'No commits'}
                  </div>
                </div>

                <div className="flex items-center gap-2 ml-4">
                  {!branch.isDefault && (
                    <button
                      onClick={() => setDefaultBranch(branch._id)}
                      className="p-2 hover:bg-gray-700 rounded transition"
                      title="Set as default"
                    >
                      <Check className="w-4 h-4 text-gray-400 hover:text-green-400" />
                    </button>
                  )}
                  <button
                    onClick={() => setSelectedBranch(branch)}
                    className="p-2 hover:bg-gray-700 rounded transition"
                    title="Branch settings"
                  >
                    <Settings className="w-4 h-4 text-gray-400 hover:text-blue-400" />
                  </button>
                  {!branch.isDefault && (
                    <button
                      onClick={() => deleteBranch(branch._id, branch.name)}
                      className="p-2 hover:bg-gray-700 rounded transition"
                      title="Delete branch"
                    >
                      <Trash2 className="w-4 h-4 text-gray-400 hover:text-red-400" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default BranchManager;
