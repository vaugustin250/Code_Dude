import React, { useState, useEffect } from 'react';
import { Plus, Tag, Download, CheckCircle } from 'lucide-react';

const ReleaseManager = ({ projectId }) => {
  const [releases, setReleases] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRelease, setNewRelease] = useState({
    version: '',
    name: '',
    description: '',
    releaseNotes: '',
    branchName: 'main'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchReleases();
  }, [projectId]);

  const fetchReleases = async () => {
    try {
      const response = await fetch(`/api/releases/${projectId}/releases`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setReleases(data.releases);
      }
    } catch (err) {
      console.error('Error fetching releases:', err);
    }
  };

  const createRelease = async () => {
    if (!newRelease.version.trim()) {
      setError('Version is required (e.g., v1.0.0)');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/releases/${projectId}/releases`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newRelease)
      });

      if (response.ok) {
        const data = await response.json();
        setReleases([data.release, ...releases]);
        setNewRelease({
          version: '',
          name: '',
          description: '',
          releaseNotes: '',
          branchName: 'main'
        });
        setShowCreateModal(false);
        setError('');
      } else {
        const errorData = await response.json();
        setError(errorData.message);
      }
    } catch (err) {
      setError('Error creating release: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const publishRelease = async (releaseId) => {
    try {
      const response = await fetch(`/api/releases/${projectId}/releases/${releaseId}/publish`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setReleases(releases.map(r => r._id === releaseId ? data.release : r));
      }
    } catch (err) {
      setError('Error publishing release: ' + err.message);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'draft':
        return 'bg-gray-700 text-gray-200';
      case 'prerelease':
        return 'bg-yellow-900 text-yellow-200';
      case 'released':
        return 'bg-green-900 text-green-200';
      case 'deprecated':
        return 'bg-red-900 text-red-200';
      default:
        return 'bg-gray-700 text-gray-200';
    }
  };

  return (
    <div className="p-6 bg-gray-900 rounded-lg">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Tag className="w-6 h-6 text-purple-400" />
          <h2 className="text-2xl font-bold text-white">Releases</h2>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
        >
          <Plus className="w-4 h-4" />
          New Release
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
          <div className="bg-gray-800 p-6 rounded-lg w-96 max-h-96 overflow-y-auto">
            <h3 className="text-xl font-bold text-white mb-4">Create Release</h3>
            
            <div className="mb-4">
              <label className="block text-gray-300 mb-2">Version *</label>
              <input
                type="text"
                placeholder="v1.0.0"
                value={newRelease.version}
                onChange={(e) => setNewRelease({ ...newRelease, version: e.target.value })}
                className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600"
              />
            </div>

            <div className="mb-4">
              <label className="block text-gray-300 mb-2">Release Name</label>
              <input
                type="text"
                placeholder="e.g., Initial Release"
                value={newRelease.name}
                onChange={(e) => setNewRelease({ ...newRelease, name: e.target.value })}
                className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600"
              />
            </div>

            <div className="mb-4">
              <label className="block text-gray-300 mb-2">Release Notes</label>
              <textarea
                placeholder="What's new in this release?"
                value={newRelease.releaseNotes}
                onChange={(e) => setNewRelease({ ...newRelease, releaseNotes: e.target.value })}
                className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600"
                rows="3"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={createRelease}
                disabled={loading}
                className="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded transition disabled:opacity-50"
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

      {/* Release List */}
      <div className="space-y-3">
        {releases.length === 0 ? (
          <p className="text-gray-400 py-8 text-center">No releases yet. Create one to mark a version!</p>
        ) : (
          releases.map(release => (
            <div
              key={release._id}
              className="bg-gray-800 p-4 rounded-lg border border-gray-700 hover:border-gray-600 transition"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <Tag className="w-5 h-5 text-purple-400" />
                    <div>
                      <span className="font-mono font-bold text-white">{release.version}</span>
                      <span className={`ml-3 px-2 py-1 text-xs rounded ${getStatusColor(release.status)}`}>
                        {release.status}
                      </span>
                    </div>
                  </div>

                  {release.name && (
                    <p className="text-sm text-gray-300 mt-1">{release.name}</p>
                  )}

                  {release.releaseNotes && (
                    <p className="text-xs text-gray-400 mt-2 line-clamp-2">{release.releaseNotes}</p>
                  )}

                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                    <span>Branch: <span className="text-gray-300">{release.branchName}</span></span>
                    {release.releasedAt && (
                      <span>Released: <span className="text-gray-300">{new Date(release.releasedAt).toLocaleDateString()}</span></span>
                    )}
                  </div>
                </div>

                {release.status === 'draft' && (
                  <button
                    onClick={() => publishRelease(release._id)}
                    className="flex items-center gap-1 px-3 py-2 bg-green-600 hover:bg-green-700 text-white text-sm rounded transition"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Publish
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ReleaseManager;
