import { useState, useCallback } from 'react';
import api from '../utils/api';

export const useTeamChat = () => {
  const [teamMessages, setTeamMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Send team message
  const sendMessage = useCallback(async (projectId, content) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await api.post(`/team/project/${projectId}/message`, {
        content,
      });

      // Add new message to the list
      setTeamMessages(prev => [...prev, response.data.data]);
      
      return response.data.data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to send message';
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get all team messages
  const getMessages = useCallback(async (projectId) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get(`/team/project/${projectId}/messages`);
      setTeamMessages(response.data.messages);

      return response.data.messages;
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to load messages';
      setError(errorMsg);
      console.error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, []);

  // Get paginated messages
  const getMessagesPaginated = useCallback(async (projectId, page = 1, limit = 50) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get(`/team/project/${projectId}/messages/paginated`, {
        params: { page, limit },
      });

      setTeamMessages(response.data.messages);
      return response.data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to load messages';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  }, []);

  // Delete message
  const deleteMessage = useCallback(async (projectId, messageId) => {
    try {
      setError(null);

      await api.delete(`/team/project/${projectId}/message/${messageId}`);

      // Remove from list
      setTeamMessages(prev => prev.filter(msg => msg._id !== messageId));
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to delete message';
      setError(errorMsg);
      throw err;
    }
  }, []);

  // Edit message
  const editMessage = useCallback(async (projectId, messageId, content) => {
    try {
      setError(null);

      const response = await api.put(
        `/team/project/${projectId}/message/${messageId}`,
        { content }
      );

      // Update in list
      setTeamMessages(prev =>
        prev.map(msg => msg._id === messageId ? response.data.data : msg)
      );

      return response.data.data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to edit message';
      setError(errorMsg);
      throw err;
    }
  }, []);

  return {
    teamMessages,
    setTeamMessages,
    loading,
    error,
    sendMessage,
    getMessages,
    getMessagesPaginated,
    deleteMessage,
    editMessage,
  };
};
