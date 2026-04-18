import React, { useState, useEffect } from 'react';
import { Users, Plus, Trash2, X } from 'lucide-react';
import api from '../utils/api';

const TeamMembers = ({ projectId, onClose }) => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('editor');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchMembers();
  }, [projectId]);

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/chat/project/${projectId}/members`);
      setMembers(response.data.members);
    } catch (err) {
      setError('Failed to load members');
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Email is required');
      return;
    }

    try {
      console.log('📧 Sending invite to:', email, 'projectId:', projectId);
      setLoading(true);
      const response = await api.post(`/chat/project/${projectId}/members/invite`, {
        email,
        role,
      });
      console.log('✅ Invite response:', response.data);
      setSuccess('✨ Member invited successfully! They can now accept the invitation.');
      setEmail('');
      setRole('editor');
      setShowInvite(false);
      setError('');
      fetchMembers();
      setTimeout(() => setSuccess(''), 5000);
    } catch (err) {
      console.error('❌ Failed to invite:', err.response?.data || err.message);
      const errorMsg = err.response?.data?.message || 'Failed to invite member';
      setError('❌ ' + errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (!window.confirm('Remove this member from the project?')) return;

    try {
      await api.delete(`/chat/project/${projectId}/members/${memberId}`);
      setSuccess('Member removed');
      fetchMembers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to remove member');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-900 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Users size={24} className="text-blue-500" />
            <h2 className="text-2xl font-bold text-white">Team Members</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white"
          >
            <X size={24} />
          </button>
        </div>

        {error && (
          <div className="bg-red-500 text-white p-3 rounded mb-4">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-500 text-white p-3 rounded mb-4">
            {success}
          </div>
        )}

        {!showInvite ? (
          <button
            onClick={() => setShowInvite(true)}
            className="mb-6 px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2 hover:bg-blue-700"
          >
            <Plus size={20} />
            Invite Member
          </button>
        ) : (
          <form onSubmit={handleInvite} className="mb-6 p-4 bg-gray-800 rounded-lg">
            <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-200 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 outline-none"
                placeholder="friend@example.com"
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-200 mb-2">
                Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 outline-none"
              >
                <option value="viewer">Viewer (Read-only)</option>
                <option value="editor">Editor (Can edit)</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 font-bold transition"
              >
                {loading ? '⏳ Sending Invite...' : '✅ Send Invite'}
              </button>
              <button
                type="button"
                onClick={() => { setShowInvite(false); setError(''); }}
                className="px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="space-y-2">
          {loading && members.length === 0 ? (
            <p className="text-gray-400">Loading members...</p>
          ) : members.length === 0 ? (
            <p className="text-gray-400">No team members yet</p>
          ) : (
            members.map((member) => (
              <div
                key={member._id}
                className="flex items-center justify-between p-3 bg-gray-800 rounded"
              >
                <div>
                  <p className="font-semibold text-white">
                    {member.userId?.name || 'Unknown'}
                  </p>
                  <p className="text-sm text-gray-400">{member.userId?.email}</p>
                  <span className="text-xs bg-blue-600 text-white px-2 py-1 rounded">
                    {member.role}
                  </span>
                </div>
                <button
                  onClick={() => handleRemoveMember(member._id)}
                  className="text-red-500 hover:text-red-600"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default TeamMembers;
