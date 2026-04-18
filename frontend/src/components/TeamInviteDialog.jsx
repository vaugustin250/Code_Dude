import React, { useState, useEffect } from 'react';
import { X, Send, Users, Loader } from 'lucide-react';
import api from '../utils/api';

const TeamInviteDialog = ({ projectId, onClose, onInviteSent }) => {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('editor');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [members, setMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(true);

  useEffect(() => {
    loadMembers();
  }, [projectId]);

  const loadMembers = async () => {
    try {
      setLoadingMembers(true);
      const response = await api.get(`/projects/${projectId}/members`);
      setMembers(response.data.members || []);
    } catch (error) {
      console.error('Error loading members:', error);
    } finally {
      setLoadingMembers(false);
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setMessage('❌ Please enter an email');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post(`/projects/${projectId}/invite`, {
        email: email.trim(),
        role: role,
      });

      if (response.data.success) {
        setMessage('✅ Invitation sent!');
        setEmail('');
        setTimeout(() => {
          setMessage('');
          onInviteSent?.();
          loadMembers();
        }, 2000);
      } else {
        setMessage(`❌ ${response.data.message}`);
      }
    } catch (error) {
      setMessage(`❌ Error: ${error.response?.data?.message || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const removeMember = async (userId) => {
    if (!window.confirm('Remove this member from project?')) return;

    try {
      await api.post(`/projects/${projectId}/remove-member`, { userId });
      loadMembers();
    } catch (error) {
      console.error('Error removing member:', error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg p-6 w-96 max-h-96 flex flex-col border border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Users size={20} className="text-blue-400" />
            <h2 className="text-lg font-semibold text-white">Invite Teammates</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-700 rounded text-gray-400"
          >
            <X size={20} />
          </button>
        </div>

        {/* Invite Form */}
        <form onSubmit={handleInvite} className="mb-4">
          <div className="flex gap-2 mb-3">
            <input
              type="email"
              placeholder="teammate@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 outline-none text-sm"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 outline-none text-sm"
            >
              <option value="viewer">Viewer</option>
              <option value="editor">Editor</option>
              <option value="owner">Owner</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold flex items-center justify-center gap-2 transition disabled:opacity-50 text-sm"
          >
            {loading ? <Loader size={16} className="animate-spin" /> : <Send size={16} />}
            {loading ? 'Sending...' : 'Send Invite'}
          </button>

          {message && (
            <div className="mt-2 text-sm text-center">
              {message.includes('✅') ? (
                <span className="text-green-400">{message}</span>
              ) : (
                <span className="text-red-400">{message}</span>
              )}
            </div>
          )}
        </form>

        {/* Current Members */}
        <div className="flex-1 border-t border-gray-700 pt-4">
          <h3 className="text-xs font-semibold text-gray-300 mb-2 uppercase">Team Members</h3>
          {loadingMembers ? (
            <div className="text-xs text-gray-400 flex items-center justify-center py-4">
              <Loader size={14} className="animate-spin mr-2" />
              Loading...
            </div>
          ) : members.length === 0 ? (
            <div className="text-xs text-gray-400 py-2">No members yet</div>
          ) : (
            <div className="space-y-2 overflow-y-auto max-h-40">
              {members.map((member) => (
                <div
                  key={member._id}
                  className="flex items-center justify-between bg-gray-700 px-3 py-2 rounded text-xs"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-200 font-semibold truncate">
                      {member.username}
                    </p>
                    <p className="text-gray-400 truncate text-xs">{member.email}</p>
                  </div>
                  <div className="flex items-center gap-2 ml-2">
                    <span className="px-2 py-1 bg-gray-600 rounded text-xs text-gray-300 whitespace-nowrap">
                      {member.role || 'member'}
                    </span>
                    {member.role !== 'owner' && (
                      <button
                        onClick={() => removeMember(member._id)}
                        className="p-1 hover:bg-red-700 rounded text-red-400"
                        title="Remove member"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeamInviteDialog;
