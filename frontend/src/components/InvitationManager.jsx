import React, { useState, useEffect } from 'react';
import {
  Mail,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  Send,
  Trash2,
  RefreshCw,
  Eye,
  Badge,
} from 'lucide-react';
import api from '../utils/api';

const InvitationManager = ({ projectId, isProjectOwner }) => {
  const [activeTab, setActiveTab] = useState('received'); // 'received' or 'sent'
  const [receivedInvitations, setReceivedInvitations] = useState([]);
  const [sentInvitations, setSentInvitations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('editor');
  const [inviteLoading, setInviteLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    if (activeTab === 'received') {
      fetchReceivedInvitations();
    } else if (activeTab === 'sent' && isProjectOwner) {
      fetchSentInvitations();
    }
  }, [activeTab, projectId, isProjectOwner]);

  const fetchReceivedInvitations = async () => {
    try {
      setLoading(true);
      const response = await api.get('/chat/invitations');
      console.log('📬 Received invitations:', response.data.invitations);
      setReceivedInvitations(response.data.invitations || []);
    } catch (error) {
      console.error('❌ Failed to load invitations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSentInvitations = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/chat/project/${projectId}/sent-invitations`);
      console.log('📨 Sent invitations:', response.data.invitations);
      setSentInvitations(response.data.invitations || []);
    } catch (error) {
      console.error('❌ Failed to load sent invitations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setMessage('❌ Please enter an email');
      return;
    }

    try {
      setInviteLoading(true);
      const response = await api.post(`/chat/project/${projectId}/members/invite`, {
        email: email.trim(),
        role,
      });

      if (response.status === 200) {
        setMessage('✅ Invitation sent successfully!');
        setEmail('');
        setRole('editor');
        setTimeout(() => {
          setMessage('');
          fetchSentInvitations();
        }, 2000);
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message;
      setMessage(`❌ ${errorMsg}`);
      console.error('Error:', error);
    } finally {
      setInviteLoading(false);
    }
  };

  const handleAccept = async (invitationId) => {
    try {
      setProcessingId(invitationId);
      await api.post(`/chat/invitation/${invitationId}/accept`);
      setReceivedInvitations(receivedInvitations.filter(inv => inv._id !== invitationId));
      setMessage('✅ Invitation accepted! Redirecting...');
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (error) {
      setMessage(`❌ Error: ${error.response?.data?.message || error.message}`);
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (invitationId) => {
    try {
      setProcessingId(invitationId);
      await api.post(`/chat/invitation/${invitationId}/reject`);
      setReceivedInvitations(receivedInvitations.filter(inv => inv._id !== invitationId));
      setMessage('✅ Invitation rejected');
      setTimeout(() => setMessage(''), 2000);
    } catch (error) {
      setMessage(`❌ Error: ${error.response?.data?.message || error.message}`);
    } finally {
      setProcessingId(null);
    }
  };

  const handleRevoke = async (invitationId) => {
    if (!window.confirm('Are you sure you want to revoke this invitation?')) return;

    try {
      setProcessingId(invitationId);
      await api.delete(`/chat/invitation/${invitationId}/revoke`);
      setSentInvitations(sentInvitations.filter(inv => inv.id !== invitationId));
      setMessage('✅ Invitation revoked');
      setTimeout(() => setMessage(''), 2000);
    } catch (error) {
      setMessage(`❌ Error: ${error.response?.data?.message || error.message}`);
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'text-yellow-400';
      case 'accepted':
        return 'text-green-400';
      case 'rejected':
        return 'text-red-400';
      case 'revoked':
        return 'text-gray-400';
      default:
        return 'text-gray-400';
    }
  };

  const getStatusBgColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500/10 border-yellow-500/30';
      case 'accepted':
        return 'bg-green-500/10 border-green-500/30';
      case 'rejected':
        return 'bg-red-500/10 border-red-500/30';
      case 'revoked':
        return 'bg-gray-500/10 border-gray-500/30';
      default:
        return 'bg-gray-500/10 border-gray-500/30';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Clock size={16} className="text-yellow-400" />;
      case 'accepted':
        return <CheckCircle size={16} className="text-green-400" />;
      case 'rejected':
        return <XCircle size={16} className="text-red-400" />;
      case 'revoked':
        return <XCircle size={16} className="text-gray-400" />;
      default:
        return <Eye size={16} className="text-gray-400" />;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="w-full bg-gray-800 border border-gray-700 rounded-lg p-6">
      {/* Message Alert */}
      {message && (
        <div className={`mb-4 p-3 rounded-lg text-sm font-medium ${
          message.includes('✅') 
            ? 'bg-green-500/10 text-green-400 border border-green-500/30'
            : 'bg-red-500/10 text-red-400 border border-red-500/30'
        }`}>
          {message}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-700">
        <button
          onClick={() => setActiveTab('received')}
          className={`px-4 py-2 font-semibold text-sm transition-colors ${
            activeTab === 'received'
              ? 'text-blue-400 border-b-2 border-blue-400'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          <Mail size={16} className="inline mr-2" />
          Received Invitations
        </button>
        {isProjectOwner && (
          <button
            onClick={() => setActiveTab('sent')}
            className={`px-4 py-2 font-semibold text-sm transition-colors ${
              activeTab === 'sent'
                ? 'text-blue-400 border-b-2 border-blue-400'
                : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            <Send size={16} className="inline mr-2" />
            Send Invitations
          </button>
        )}
      </div>

      {/* Received Invitations Tab */}
      {activeTab === 'received' && (
        <div>
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Mail size={20} className="text-blue-400" />
            Your Pending Invitations
          </h3>

          {loading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw size={20} className="animate-spin text-gray-400 mr-2" />
              <span className="text-gray-400">Loading invitations...</span>
            </div>
          ) : receivedInvitations.length === 0 ? (
            <div className="text-center py-8">
              <Mail size={40} className="mx-auto text-gray-600 mb-3" />
              <p className="text-gray-400">No pending invitations</p>
            </div>
          ) : (
            <div className="space-y-3">
              {receivedInvitations.map((invitation) => (
                <div
                  key={invitation._id}
                  className="bg-gray-700 border border-gray-600 rounded-lg p-4 hover:border-blue-500/50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="text-white font-semibold">
                          {invitation.projectId?.name || invitation.projectName}
                        </h4>
                        <Badge size={14} className="text-blue-400" />
                      </div>
                      <p className="text-sm text-gray-300">
                        Invited by: <span className="font-semibold">{invitation.invitedByName}</span>
                      </p>
                      <p className="text-sm text-gray-400 mt-1">
                        Role: <span className="font-semibold text-blue-400">{invitation.role}</span>
                      </p>
                      <p className="text-xs text-gray-500 mt-2">
                        {formatDate(invitation.createdAt)}
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => handleAccept(invitation._id)}
                        disabled={processingId === invitation._id}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded font-semibold text-sm transition-colors disabled:opacity-50 flex items-center gap-2"
                      >
                        {processingId === invitation._id ? (
                          <RefreshCw size={14} className="animate-spin" />
                        ) : (
                          <CheckCircle size={14} />
                        )}
                        Accept
                      </button>
                      <button
                        onClick={() => handleReject(invitation._id)}
                        disabled={processingId === invitation._id}
                        className="px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded font-semibold text-sm transition-colors disabled:opacity-50 flex items-center gap-2"
                      >
                        {processingId === invitation._id ? (
                          <RefreshCw size={14} className="animate-spin" />
                        ) : (
                          <XCircle size={14} />
                        )}
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Send Invitations Tab */}
      {activeTab === 'sent' && isProjectOwner && (
        <div>
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Send size={20} className="text-blue-400" />
            Manage Team Invitations
          </h3>

          {/* Invite Form */}
          <div className="bg-gray-700 border border-gray-600 rounded-lg p-4 mb-6">
            <form onSubmit={handleInvite} className="space-y-4">
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="Enter email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 px-4 py-2 bg-gray-600 text-white rounded border border-gray-500 focus:border-blue-500 outline-none text-sm placeholder-gray-400"
                  required
                />
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="px-4 py-2 bg-gray-600 text-white rounded border border-gray-500 focus:border-blue-500 outline-none text-sm"
                >
                  <option value="viewer">Viewer</option>
                  <option value="editor">Editor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={inviteLoading || !email.trim()}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {inviteLoading ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    Send Invitation
                  </>
                )}
              </button>

              <p className="text-xs text-gray-400 text-center">
                💡 An email will be sent to the user. They can accept or reject in the CodeDude app.
              </p>
            </form>
          </div>

          {/* Sent Invitations List */}
          <div>
            <h4 className="text-sm font-semibold text-gray-300 mb-3 uppercase">
              <Users size={16} className="inline mr-2" />
              Invitation History
            </h4>

            {loading ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw size={20} className="animate-spin text-gray-400 mr-2" />
                <span className="text-gray-400">Loading...</span>
              </div>
            ) : sentInvitations.length === 0 ? (
              <div className="text-center py-6">
                <Users size={32} className="mx-auto text-gray-600 mb-2" />
                <p className="text-gray-400 text-sm">No invitations sent yet</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {sentInvitations.map((invitation) => (
                  <div
                    key={invitation.id}
                    className={`border rounded-lg p-3 transition-colors ${getStatusBgColor(invitation.status)}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {getStatusIcon(invitation.status)}
                          <p className="text-sm font-semibold text-white truncate">
                            {invitation.email}
                          </p>
                          <span className={`text-xs font-semibold px-2 py-1 rounded ${getStatusColor(invitation.status)}`}>
                            {invitation.status.charAt(0).toUpperCase() + invitation.status.slice(1)}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400">
                          Role: {invitation.role} • {formatDate(invitation.createdAt)}
                        </p>
                        {invitation.acceptedAt && (
                          <p className="text-xs text-green-400 mt-1">
                            ✓ Accepted on {formatDate(invitation.acceptedAt)}
                          </p>
                        )}
                      </div>

                      {invitation.status === 'pending' && (
                        <button
                          onClick={() => handleRevoke(invitation.id)}
                          disabled={processingId === invitation.id}
                          className="ml-2 p-2 hover:bg-red-600/20 rounded transition-colors disabled:opacity-50"
                          title="Revoke invitation"
                        >
                          {processingId === invitation.id ? (
                            <RefreshCw size={14} className="animate-spin text-red-400" />
                          ) : (
                            <Trash2 size={14} className="text-red-400" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {sentInvitations.length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-600 text-xs text-gray-400 grid grid-cols-3 gap-2">
                <div className="text-center">
                  <p className="font-semibold text-blue-400">{sentInvitations.filter(i => i.status === 'pending').length}</p>
                  <p>Pending</p>
                </div>
                <div className="text-center">
                  <p className="font-semibold text-green-400">{sentInvitations.filter(i => i.status === 'accepted').length}</p>
                  <p>Accepted</p>
                </div>
                <div className="text-center">
                  <p className="font-semibold text-red-400">{sentInvitations.filter(i => i.status === 'rejected' || i.status === 'revoked').length}</p>
                  <p>Rejected</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default InvitationManager;
