import React, { useState, useEffect } from 'react';
import { Plus, AlertCircle, CheckCircle, Clock, XCircle } from 'lucide-react';

const IssueTracker = ({ projectId }) => {
  const [issues, setIssues] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newIssue, setNewIssue] = useState({
    title: '',
    description: '',
    type: 'task',
    priority: 'medium',
    labels: []
  });
  const [filterStatus, setFilterStatus] = useState('open');
  const [filterPriority, setFilterPriority] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchIssues();
  }, [projectId, filterStatus, filterPriority]);

  const fetchIssues = async () => {
    try {
      let url = `/api/issues/${projectId}/issues?status=${filterStatus}`;
      if (filterPriority) url += `&priority=${filterPriority}`;
      
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setIssues(data.issues);
      }
    } catch (err) {
      console.error('Error fetching issues:', err);
    }
  };

  const createIssue = async () => {
    if (!newIssue.title.trim()) {
      setError('Title is required');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/issues/${projectId}/issues`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newIssue)
      });

      if (response.ok) {
        const data = await response.json();
        setIssues([data.issue, ...issues]);
        setNewIssue({
          title: '',
          description: '',
          type: 'task',
          priority: 'medium',
          labels: []
        });
        setShowCreateModal(false);
        setError('');
      } else {
        const errorData = await response.json();
        setError(errorData.message);
      }
    } catch (err) {
      setError('Error creating issue: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateIssueStatus = async (issueId, newStatus) => {
    try {
      const response = await fetch(`/api/issues/${projectId}/issues/${issueId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        const data = await response.json();
        setIssues(issues.map(i => i._id === issueId ? data.issue : i));
      }
    } catch (err) {
      setError('Error updating issue: ' + err.message);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'open':
        return <AlertCircle className="w-4 h-4 text-blue-400" />;
      case 'in-progress':
        return <Clock className="w-4 h-4 text-yellow-400" />;
      case 'closed':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'on-hold':
        return <XCircle className="w-4 h-4 text-red-400" />;
      default:
        return null;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-900 text-red-200';
      case 'high':
        return 'bg-orange-900 text-orange-200';
      case 'medium':
        return 'bg-yellow-900 text-yellow-200';
      case 'low':
        return 'bg-green-900 text-green-200';
      default:
        return 'bg-gray-700 text-gray-200';
    }
  };

  const getTypeIcon = (type) => {
    const iconMap = {
      bug: '🐛',
      feature: '✨',
      enhancement: '📈',
      documentation: '📚',
      task: '✓',
      question: '❓'
    };
    return iconMap[type] || '📌';
  };

  return (
    <div className="p-6 bg-gray-900 rounded-lg">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <AlertCircle className="w-6 h-6 text-blue-400" />
          Issue Tracker
        </h2>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
        >
          <Plus className="w-4 h-4" />
          New Issue
        </button>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-900 text-red-200 rounded-lg">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 bg-gray-800 text-white rounded border border-gray-700"
        >
          <option value="open">Open</option>
          <option value="in-progress">In Progress</option>
          <option value="closed">Closed</option>
          <option value="on-hold">On Hold</option>
        </select>
        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
          className="px-3 py-2 bg-gray-800 text-white rounded border border-gray-700"
        >
          <option value="">All Priorities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-6 rounded-lg w-96 max-h-96 overflow-y-auto">
            <h3 className="text-xl font-bold text-white mb-4">Create Issue</h3>
            
            <div className="mb-4">
              <label className="block text-gray-300 mb-2">Title</label>
              <input
                type="text"
                placeholder="Issue title"
                value={newIssue.title}
                onChange={(e) => setNewIssue({ ...newIssue, title: e.target.value })}
                className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600"
              />
            </div>

            <div className="mb-4">
              <label className="block text-gray-300 mb-2">Type</label>
              <select
                value={newIssue.type}
                onChange={(e) => setNewIssue({ ...newIssue, type: e.target.value })}
                className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600"
              >
                <option value="bug">Bug</option>
                <option value="feature">Feature</option>
                <option value="enhancement">Enhancement</option>
                <option value="task">Task</option>
              </select>
            </div>

            <div className="mb-4">
              <label className="block text-gray-300 mb-2">Priority</label>
              <select
                value={newIssue.priority}
                onChange={(e) => setNewIssue({ ...newIssue, priority: e.target.value })}
                className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>

            <div className="flex gap-2">
              <button
                onClick={createIssue}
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

      {/* Issue List */}
      <div className="space-y-2">
        {issues.length === 0 ? (
          <p className="text-gray-400 py-8 text-center">No issues found</p>
        ) : (
          issues.map(issue => (
            <div
              key={issue._id}
              className="bg-gray-800 p-4 rounded-lg border border-gray-700 hover:border-gray-600 transition"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{getTypeIcon(issue.type)}</span>
                    <span className="font-mono text-xs text-gray-400">#{issue._id.slice(0, 8)}</span>
                    <span className="text-white font-semibold">{issue.title}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-2">
                    {getStatusIcon(issue.status)}
                    <span className={`px-2 py-1 text-xs rounded ${getPriorityColor(issue.priority)}`}>
                      {issue.priority}
                    </span>
                  </div>
                  
                  {issue.labels.length > 0 && (
                    <div className="flex gap-1 mt-2">
                      {issue.labels.map(label => (
                        <span key={label} className="px-2 py-1 bg-gray-700 text-gray-200 text-xs rounded">
                          {label}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <select
                  value={issue.status}
                  onChange={(e) => updateIssueStatus(issue._id, e.target.value)}
                  className="px-2 py-1 bg-gray-700 text-white text-sm rounded border border-gray-600"
                >
                  <option value="open">Open</option>
                  <option value="in-progress">In Progress</option>
                  <option value="closed">Closed</option>
                  <option value="on-hold">On Hold</option>
                </select>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default IssueTracker;
