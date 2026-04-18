import React, { useState, useEffect } from 'react';
import { Plus, Link2, Settings, Trash2, Send, CheckCircle, XCircle } from 'lucide-react';

const WebhookManager = ({ projectId }) => {
  const [webhooks, setWebhooks] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newWebhook, setNewWebhook] = useState({
    name: '',
    description: '',
    url: '',
    events: []
  });
  const [selectedWebhook, setSelectedWebhook] = useState(null);
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const token = localStorage.getItem('token');

  const WEBHOOK_EVENTS = [
    'commit.created',
    'commit.reverted',
    'branch.created',
    'branch.deleted',
    'branch.merged',
    'pr.created',
    'pr.approved',
    'pr.rejected',
    'pr.merged',
    'issue.created',
    'issue.updated',
    'issue.closed',
    'release.created',
    'release.published'
  ];

  useEffect(() => {
    fetchWebhooks();
  }, [projectId]);

  useEffect(() => {
    if (selectedWebhook) {
      fetchDeliveries(selectedWebhook._id);
    }
  }, [selectedWebhook]);

  const fetchWebhooks = async () => {
    try {
      const response = await fetch(`/api/webhooks/${projectId}/webhooks`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setWebhooks(data.webhooks);
      }
    } catch (err) {
      console.error('Error fetching webhooks:', err);
    }
  };

  const fetchDeliveries = async (webhookId) => {
    try {
      const response = await fetch(`/api/webhooks/${projectId}/webhooks/${webhookId}/deliveries?limit=10`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setDeliveries(data.deliveries);
      }
    } catch (err) {
      console.error('Error fetching deliveries:', err);
    }
  };

  const createWebhook = async () => {
    if (!newWebhook.name.trim() || !newWebhook.url.trim() || newWebhook.events.length === 0) {
      setError('Name, URL, and at least one event are required');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/webhooks/${projectId}/webhooks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newWebhook)
      });

      if (response.ok) {
        const data = await response.json();
        setWebhooks([...webhooks, data.webhook]);
        setNewWebhook({
          name: '',
          description: '',
          url: '',
          events: []
        });
        setShowCreateModal(false);
        setError('');
      } else {
        const errorData = await response.json();
        setError(errorData.message);
      }
    } catch (err) {
      setError('Error creating webhook: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const testWebhook = async (webhookId) => {
    try {
      const response = await fetch(`/api/webhooks/${projectId}/webhooks/${webhookId}/test`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        alert('Webhook test sent! Check deliveries for result.');
        fetchDeliveries(webhookId);
      }
    } catch (err) {
      alert('Error testing webhook: ' + err.message);
    }
  };

  const deleteWebhook = async (webhookId) => {
    if (!window.confirm('Delete this webhook?')) return;

    try {
      const response = await fetch(`/api/webhooks/${projectId}/webhooks/${webhookId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        setWebhooks(webhooks.filter(w => w._id !== webhookId));
        if (selectedWebhook?._id === webhookId) {
          setSelectedWebhook(null);
        }
      }
    } catch (err) {
      setError('Error deleting webhook: ' + err.message);
    }
  };

  const toggleEventSelection = (event) => {
    setNewWebhook({
      ...newWebhook,
      events: newWebhook.events.includes(event)
        ? newWebhook.events.filter(e => e !== event)
        : [...newWebhook.events, event]
    });
  };

  return (
    <div className="p-6 bg-gray-900 rounded-lg">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Link2 className="w-6 h-6 text-green-400" />
          <h2 className="text-2xl font-bold text-white">Webhooks</h2>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition"
        >
          <Plus className="w-4 h-4" />
          New Webhook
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
          <div className="bg-gray-800 p-6 rounded-lg w-full max-w-lg max-h-96 overflow-y-auto">
            <h3 className="text-xl font-bold text-white mb-4">Create Webhook</h3>
            
            <div className="mb-4">
              <label className="block text-gray-300 mb-2">Webhook Name</label>
              <input
                type="text"
                placeholder="e.g., Slack Notifications"
                value={newWebhook.name}
                onChange={(e) => setNewWebhook({ ...newWebhook, name: e.target.value })}
                className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600"
              />
            </div>

            <div className="mb-4">
              <label className="block text-gray-300 mb-2">Webhook URL *</label>
              <input
                type="url"
                placeholder="https://hooks.slack.com/services/..."
                value={newWebhook.url}
                onChange={(e) => setNewWebhook({ ...newWebhook, url: e.target.value })}
                className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600"
              />
            </div>

            <div className="mb-4">
              <label className="block text-gray-300 mb-2">Events *</label>
              <div className="grid grid-cols-2 gap-2">
                {WEBHOOK_EVENTS.map(event => (
                  <label key={event} className="flex items-center gap-2 text-gray-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newWebhook.events.includes(event)}
                      onChange={() => toggleEventSelection(event)}
                      className="w-4 h-4"
                    />
                    <span className="text-sm">{event}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={createWebhook}
                disabled={loading}
                className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded transition disabled:opacity-50"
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

      {/* Webhook List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          {webhooks.length === 0 ? (
            <p className="text-gray-400 py-8 text-center">No webhooks yet. Create one to integrate external services!</p>
          ) : (
            webhooks.map(webhook => (
              <div
                key={webhook._id}
                onClick={() => setSelectedWebhook(webhook)}
                className={`p-4 rounded-lg border cursor-pointer transition ${
                  selectedWebhook?._id === webhook._id
                    ? 'bg-gray-700 border-green-500'
                    : 'bg-gray-800 border-gray-700 hover:border-gray-600'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="font-semibold text-white">{webhook.name}</p>
                    <p className="text-xs text-gray-400 truncate">{webhook.url}</p>
                    <div className="flex gap-1 mt-2 flex-wrap">
                      {webhook.events.slice(0, 3).map(event => (
                        <span key={event} className="px-2 py-1 bg-gray-700 text-gray-200 text-xs rounded">
                          {event}
                        </span>
                      ))}
                      {webhook.events.length > 3 && (
                        <span className="px-2 py-1 bg-gray-700 text-gray-200 text-xs rounded">
                          +{webhook.events.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteWebhook(webhook._id);
                    }}
                    className="p-2 hover:bg-red-900 rounded transition"
                  >
                    <Trash2 className="w-4 h-4 text-red-400" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Details Panel */}
        {selectedWebhook && (
          <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-white">Details & Deliveries</h3>
              <button
                onClick={() => testWebhook(selectedWebhook._id)}
                className="flex items-center gap-1 px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded transition"
              >
                <Send className="w-3 h-3" />
                Test
              </button>
            </div>

            <div className="mb-4 text-sm">
              <p className="text-gray-400">URL:</p>
              <p className="text-gray-200 truncate font-mono text-xs">{selectedWebhook.url}</p>
            </div>

            <div className="mb-4">
              <p className="text-gray-400 text-sm mb-2">Events:</p>
              <div className="flex flex-wrap gap-1">
                {selectedWebhook.events.map(event => (
                  <span key={event} className="px-2 py-1 bg-gray-700 text-gray-200 text-xs rounded">
                    {event}
                  </span>
                ))}
              </div>
            </div>

            <hr className="border-gray-700 my-4" />

            <h4 className="font-bold text-white mb-2 text-sm">Recent Deliveries</h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {deliveries.length === 0 ? (
                <p className="text-gray-400 text-xs">No deliveries yet</p>
              ) : (
                deliveries.map((delivery, idx) => (
                  <div key={idx} className="p-2 bg-gray-700 rounded text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-300">{delivery.eventType}</span>
                      {delivery.statusCode >= 200 && delivery.statusCode < 300 ? (
                        <CheckCircle className="w-3 h-3 text-green-400" />
                      ) : (
                        <XCircle className="w-3 h-3 text-red-400" />
                      )}
                    </div>
                    <p className="text-gray-400">{delivery.statusCode} • {delivery.duration}ms</p>
                    <p className="text-gray-500">{new Date(delivery.timestamp).toLocaleTimeString()}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WebhookManager;
