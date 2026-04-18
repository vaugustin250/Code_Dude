import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { io } from 'socket.io-client';

export default function ActivityFeed() {
  const { projectId } = useParams();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');

  // Fetch activities from database on component mount
  const fetchActivities = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      const response = await fetch(
        `/api/project/${projectId}/activities/recent`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) throw new Error('Failed to fetch activities');
      
      const data = await response.json();
      // Sort by timestamp (most recent first) to ensure proper ordering
      const sortedActivities = (Array.isArray(data) ? data : []).sort((a, b) => {
        const timeA = new Date(a.createdAt || a.timestamp).getTime();
        const timeB = new Date(b.createdAt || b.timestamp).getTime();
        return timeB - timeA; // Descending order (newest first)
      });
      setActivities(sortedActivities);
      setError(null);
    } catch (err) {
      console.error('Error fetching activities:', err);
      setError('Failed to load activity history');
    } finally {
      setLoading(false);
    }
  };

  // Fetch on mount
  useEffect(() => {
    if (projectId) {
      fetchActivities();
    }
  }, [projectId]);

  // Listen for real-time activity updates via Socket.io
  useEffect(() => {
    if (!projectId) return;

    const socketUrl = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:8080';
    const socket = io(socketUrl, {
      auth: {
        token: localStorage.getItem('token'),
      },
    });

    // Listen for new activities
    socket.on('activity-history', (newActivities) => {
      if (Array.isArray(newActivities)) {
        // Sort by timestamp (most recent first)
        const sorted = newActivities.sort((a, b) => {
          const timeA = new Date(a.createdAt || a.timestamp).getTime();
          const timeB = new Date(b.createdAt || b.timestamp).getTime();
          return timeB - timeA; // Descending order (newest first)
        });
        setActivities(sorted);
      }
    });

    socket.on('code-committed', (data) => {
      setActivities((prev) => [
        {
          _id: Date.now(),
          actionType: 'CODE_COMMITTED',
          userName: data.userName,
          description: `Committed: "${data.message}"`,
          details: { commitMessage: data.message },
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    });

    socket.on('user-joined', (data) => {
      setActivities((prev) => [
        {
          _id: Date.now(),
          actionType: 'USER_JOINED',
          userName: data.userName,
          description: `${data.userName} joined the project`,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    });

    return () => {
      socket.disconnect();
    };
  }, [projectId]);

  const filteredActivities = activities
    .filter((activity) => {
      if (filter === 'all') return true;
      return activity.actionType?.toLowerCase().includes(filter.toLowerCase());
    })
    .sort((a, b) => {
      // Sort by timestamp (most recent first)
      const timeA = new Date(a.createdAt || a.timestamp).getTime();
      const timeB = new Date(b.createdAt || b.timestamp).getTime();
      return timeB - timeA; // Descending order (newest first)
    });

  const getActivityIcon = (actionType) => {
    const icons = {
      CODE_COMMITTED: '📦',
      FILE_CREATED: '📄',
      FILE_MODIFIED: '✏️',
      FILE_DELETED: '🗑️',
      FILE_UPLOADED: '📤',
      FOLDER_CREATED: '📁',
      FOLDER_DELETED: '🗂️',
      PR_CREATED: '🔀',
      PR_APPROVED: '✓',
      PR_MERGED: '🔗',
      TEST_RUN: '🧪',
      USER_JOINED: '👤',
      USER_LEFT: '👋',
      TEAM_MEMBER_ADDED: '👥',
      CODE_FORMATTED: '🎨',
      ENV_VAR_ADDED: '🔐',
    };
    return icons[actionType] || '📝';
  };

  const getActivityColor = (actionType) => {
    const colors = {
      CODE_COMMITTED: 'bg-blue-100 text-blue-800',
      FILE_CREATED: 'bg-green-100 text-green-800',
      FILE_MODIFIED: 'bg-yellow-100 text-yellow-800',
      FILE_DELETED: 'bg-red-100 text-red-800',
      FILE_UPLOADED: 'bg-cyan-100 text-cyan-800',
      FOLDER_CREATED: 'bg-amber-100 text-amber-800',
      FOLDER_DELETED: 'bg-red-100 text-red-800',
      PR_CREATED: 'bg-purple-100 text-purple-800',
      PR_APPROVED: 'bg-emerald-100 text-emerald-800',
      TEST_RUN: 'bg-orange-100 text-orange-800',
      USER_JOINED: 'bg-indigo-100 text-indigo-800',
    };
    return colors[actionType] || 'bg-gray-100 text-gray-800';
  };

  const getTimeAgo = (timestamp) => {
    const now = new Date();
    const then = new Date(timestamp);
    const seconds = Math.floor((now - then) / 1000);

    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;

    return then.toLocaleDateString();
  };

  return (
    <div className="activity-feed p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
      <div className="mb-4">
        <h2 className="text-xl font-bold mb-3 dark:text-white">📋 Activity Timeline</h2>

        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-2 mb-4">
          {['all', 'CODE_COMMITTED', 'FILE_CREATED', 'USER_JOINED'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded text-sm transition-colors ${
                filter === f
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-300'
              }`}
            >
              {f === 'all' ? 'All' : f.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <div className="animate-spin mb-2">⏳</div>
          Loading activities...
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="p-4 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 rounded mb-4">
          {error}
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredActivities.length === 0 && (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <p>📭 No activities yet</p>
          <p className="text-sm mt-2">Start collaborating to see activities here</p>
        </div>
      )}

      {/* Activity List */}
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {filteredActivities.map((activity) => (
          <div
            key={activity._id}
            className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors border-l-4 border-blue-400"
          >
            {/* Icon */}
            <span className="text-xl mt-1 flex-shrink-0">
              {getActivityIcon(activity.actionType)}
            </span>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-gray-900 dark:text-white">
                  {activity.userName || 'Unknown'}
                </span>
                <span
                  className={`text-xs px-2 py-1 rounded-full ${getActivityColor(
                    activity.actionType
                  )}`}
                >
                  {activity.actionType?.replace('_', ' ') || 'Activity'}
                </span>
              </div>

              {/* Description */}
              <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                {activity.description}
              </p>

              {/* Details */}
              {activity.details?.commitMessage && (
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 italic">
                  "{activity.details.commitMessage}"
                </p>
              )}

              {/* Timestamp */}
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                {getTimeAgo(activity.createdAt)}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Refresh Button */}
      <button
        onClick={fetchActivities}
        className="mt-4 w-full px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded transition-colors text-sm font-medium"
      >
        🔄 Refresh Activities
      </button>
    </div>
  );
}
