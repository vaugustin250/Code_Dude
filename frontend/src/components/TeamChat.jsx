import React, { useState, useEffect, useRef } from 'react';
import { Send, Trash2, Edit2, Check, X } from 'lucide-react';
import { useTeamChat } from '../hooks/useTeamChat';
import { useAuth } from '../hooks/useAuth';

const TeamChat = ({ projectId, projectName }) => {
  const { user } = useAuth();
  const {
    teamMessages,
    loading,
    error,
    sendMessage,
    getMessages,
    deleteMessage,
    editMessage,
  } = useTeamChat();

  const [messageInput, setMessageInput] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  // Load messages on mount or when projectId changes
  useEffect(() => {
    if (projectId) {
      getMessages(projectId);
    }
  }, [projectId, getMessages]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [teamMessages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageInput.trim() || sending) return;

    try {
      setSending(true);
      await sendMessage(projectId, messageInput);
      setMessageInput('');
    } catch (err) {
      console.error('Failed to send message:', err);
    } finally {
      setSending(false);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!window.confirm('Delete this message?')) return;

    try {
      await deleteMessage(projectId, messageId);
    } catch (err) {
      console.error('Failed to delete message:', err);
    }
  };

  const handleEditMessage = async (messageId) => {
    if (!editContent.trim()) return;

    try {
      await editMessage(projectId, messageId, editContent);
      setEditingId(null);
      setEditContent('');
    } catch (err) {
      console.error('Failed to edit message:', err);
    }
  };

  const startEdit = (message) => {
    setEditingId(message._id);
    setEditContent(message.content);
  };

  return (
    <div className="flex flex-col h-full bg-gray-900 rounded-lg">
      {/* Header */}
      <div className="bg-gray-800 p-4 border-b border-gray-700">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <span className="w-3 h-3 bg-green-500 rounded-full"></span>
          Team Chat - {projectName}
        </h2>
        <p className="text-sm text-gray-400">{teamMessages.length} messages</p>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-900 border border-red-700 text-red-200 p-3 m-3 rounded text-sm">
          ❌ {error}
        </div>
      )}

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading && teamMessages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-400">Loading messages...</p>
          </div>
        ) : teamMessages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-400">No messages yet. Start the conversation!</p>
          </div>
        ) : (
          teamMessages.map((message) => (
            <div
              key={message._id}
              className={`flex gap-3 ${
                message.senderId === user?.id ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                  message.senderId === user?.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-100'
                }`}
              >
                {message.senderId !== user?.id && (
                  <p className="text-xs font-semibold text-gray-300 mb-1">
                    {message.senderName}
                  </p>
                )}

                {editingId === message._id ? (
                  <div className="space-y-2">
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="w-full p-2 bg-gray-800 text-white rounded text-sm"
                      rows="2"
                    />
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => handleEditMessage(message._id)}
                        className="text-green-400 hover:text-green-300"
                        title="Save"
                      >
                        <Check size={16} />
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="text-red-400 hover:text-red-300"
                        title="Cancel"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-sm break-words">{message.content}</p>
                    <p className="text-xs opacity-70 mt-1">
                      {new Date(message.createdAt).toLocaleTimeString()}
                    </p>
                  </>
                )}
              </div>

              {/* Message Actions */}
              {message.senderId === user?.id && editingId !== message._id && (
                <div className="flex gap-2 items-start pt-1">
                  <button
                    onClick={() => startEdit(message)}
                    className="text-gray-400 hover:text-blue-400 transition"
                    title="Edit"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    onClick={() => handleDeleteMessage(message._id)}
                    className="text-gray-400 hover:text-red-400 transition"
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              )}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="bg-gray-800 p-4 border-t border-gray-700">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            placeholder="Type a message..."
            disabled={sending}
            className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-blue-500 outline-none placeholder-gray-400 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={sending || !messageInput.trim()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2 transition"
          >
            {sending ? '...' : <Send size={20} />}
          </button>
        </form>
      </div>
    </div>
  );
};

export default TeamChat;
