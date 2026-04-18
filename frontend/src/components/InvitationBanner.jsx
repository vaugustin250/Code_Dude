import React, { useState, useEffect } from 'react';
import { Mail, CheckCircle, XCircle, Bell, AlertCircle } from 'lucide-react';
import api from '../utils/api';

const InvitationBanner = ({ onInvitationCount }) => {
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    fetchInvitations();
    // Refresh every 60 seconds to reduce background polling noise
    const interval = setInterval(fetchInvitations, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Notify parent of invitation count
    if (onInvitationCount) {
      onInvitationCount(invitations.length);
    }
  }, [invitations, onInvitationCount]);

  const fetchInvitations = async () => {
    try {
      setLoading(true);
      const response = await api.get('/chat/invitations');
      const pending = response.data.invitations?.filter(inv => inv.status === 'pending') || [];
      setInvitations(pending);
      setShowBanner(pending.length > 0);
    } catch (error) {
      console.error('❌ Failed to load invitations:', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (invitationId) => {
    try {
      setProcessingId(invitationId);
      console.log('✅ Accepting invitation:', invitationId);
      await api.post(`/chat/invitation/${invitationId}/accept`);
      console.log('✨ Invitation accepted');
      setInvitations(invitations.filter(inv => inv._id !== invitationId));
      // Refresh after a delay to let backend update
      setTimeout(() => window.location.reload(), 1500);
    } catch (error) {
      console.error('❌ Failed to accept invitation:', error.response?.data || error.message);
      alert('Failed to accept invitation: ' + (error.response?.data?.message || error.message));
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (invitationId) => {
    try {
      setProcessingId(invitationId);
      console.log('❌ Rejecting invitation:', invitationId);
      await api.post(`/chat/invitation/${invitationId}/reject`);
      console.log('✨ Invitation rejected');
      setInvitations(invitations.filter(inv => inv._id !== invitationId));
    } catch (error) {
      console.error('❌ Failed to reject invitation:', error.response?.data || error.message);
      alert('Failed to reject invitation: ' + (error.response?.data?.message || error.message));
    } finally {
      setProcessingId(null);
    }
  };

  if (loading || !showBanner || invitations.length === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 space-y-2 z-40 max-w-md">
      {invitations.map((invitation, index) => (
        <div
          key={invitation._id}
          className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg p-4 shadow-lg border-l-4 border-blue-400 animate-pulse"
          style={{
            animationDelay: `${index * 0.2}s`,
          }}
        >
          <div className="flex items-start gap-3">
            <Bell size={20} className="flex-shrink-0 mt-1 animate-bounce" />
            <div className="flex-1">
              <p className="font-semibold text-sm mb-1">
                📬 New Invitation
              </p>
              <p className="text-sm text-blue-100">
                You've been invited to join <strong>{invitation.projectId?.name || invitation.projectName}</strong>
              </p>
              <p className="text-xs text-blue-200 mt-1">
                Role: <strong>{invitation.role.toUpperCase()}</strong> • By {invitation.invitedByName}
              </p>

              {/* Action Buttons */}
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => handleAccept(invitation._id)}
                  disabled={processingId === invitation._id}
                  className="flex-1 px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded font-semibold text-xs transition disabled:opacity-50 flex items-center justify-center gap-1"
                >
                  {processingId === invitation._id ? (
                    <span className="animate-spin">⌛</span>
                  ) : (
                    <CheckCircle size={14} />
                  )}
                  Accept
                </button>
                <button
                  onClick={() => handleReject(invitation._id)}
                  disabled={processingId === invitation._id}
                  className="flex-1 px-3 py-2 bg-red-600/30 hover:bg-red-600/50 text-red-200 rounded font-semibold text-xs transition disabled:opacity-50 flex items-center justify-center gap-1"
                >
                  {processingId === invitation._id ? (
                    <span className="animate-spin">⌛</span>
                  ) : (
                    <XCircle size={14} />
                  )}
                  Reject
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default InvitationBanner;
