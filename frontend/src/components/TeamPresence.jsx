import React, { useState, useEffect, useMemo } from 'react';
import { Users, Activity, Eye, Edit, Search, X, ChevronDown } from 'lucide-react';

const TeamPresence = ({ teamPresence, activityFeed, executingUsers }) => {
  const [activeTab, setActiveTab] = useState('presence'); // 'presence' or 'activity'
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    activityType: '', // all, joined, left, commit, file, folder, code
    userName: '',
    dateRange: 'all', // all, today, week, month
  });

  // Get unique usernames for filter dropdown
  const userNames = useMemo(() => {
    if (!activityFeed) return [];
    return [...new Set(activityFeed.map(a => a.userName).filter(Boolean))];
  }, [activityFeed]);

  // Filter and search activities
  const filteredActivities = useMemo(() => {
    if (!activityFeed) return [];

    return activityFeed.filter(activity => {
      const activityType = (activity.type || activity.actionType || '').toLowerCase();
      const userName = (activity.userName || '').toLowerCase();
      const query = searchQuery.toLowerCase();
      const timestamp = new Date(activity.timestamp || activity.createdAt);
      const now = new Date();
      const daysDiff = (now - timestamp) / (1000 * 60 * 60 * 24);

      // Search filter
      if (query && !userName.includes(query) && !activityType.includes(query)) {
        return false;
      }

      // Activity type filter
      if (filters.activityType) {
        switch (filters.activityType) {
          case 'joined':
            if (!activityType.includes('joined')) return false;
            break;
          case 'left':
            if (!activityType.includes('left')) return false;
            break;
          case 'commit':
            if (!activityType.includes('commit')) return false;
            break;
          case 'file':
            if (!activityType.includes('file')) return false;
            break;
          case 'folder':
            if (!activityType.includes('folder')) return false;
            break;
          case 'code':
            if (!activityType.includes('code') && !activityType.includes('modified')) return false;
            break;
          default:
            break;
        }
      }

      // Username filter
      if (filters.userName && !userName.includes(filters.userName.toLowerCase())) {
        return false;
      }

      // Date range filter
      if (filters.dateRange !== 'all') {
        switch (filters.dateRange) {
          case 'today':
            if (daysDiff > 1) return false;
            break;
          case 'week':
            if (daysDiff > 7) return false;
            break;
          case 'month':
            if (daysDiff > 30) return false;
            break;
          default:
            break;
        }
      }

      return true;
    });
  }, [activityFeed, searchQuery, filters]);

  return (
    <div className="w-64 bg-gray-900 border-l border-gray-700 flex flex-col overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-gray-700">
        <button
          onClick={() => setActiveTab('presence')}
          className={`flex-1 py-3 px-4 text-sm font-medium transition flex items-center justify-center gap-2 ${
            activeTab === 'presence'
              ? 'bg-gray-800 text-blue-400 border-b-2 border-blue-400'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          <Users size={16} />
          Team
        </button>
        <button
          onClick={() => setActiveTab('activity')}
          className={`flex-1 py-3 px-4 text-sm font-medium transition flex items-center justify-center gap-2 ${
            activeTab === 'activity'
              ? 'bg-gray-800 text-green-400 border-b-2 border-green-400'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          <Activity size={16} />
          Activity
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'presence' ? (
          // Team Presence View
          <div className="p-3">
            {teamPresence && teamPresence.length > 0 ? (
              <div className="space-y-2">
                {teamPresence.map((user) => (
                  <div
                    key={user.userId}
                    className="p-3 bg-gray-800 rounded border border-gray-700 hover:border-gray-600 transition"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-sm font-medium text-gray-200 truncate">
                          {user.userName}
                        </span>
                      </div>
                      {executingUsers?.includes(user.userId) && (
                        <span className="text-xs bg-orange-600 px-2 py-1 rounded">Running</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      {user.isEditing ? (
                        <>
                          <Edit size={12} />
                          <span>Editing {user.currentFile?.split('/').pop() || 'code'}</span>
                        </>
                      ) : (
                        <>
                          <Eye size={12} />
                          <span>Viewing</span>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center text-gray-500 text-sm">
                👥 No team members online
              </div>
            )}
          </div>
        ) : (
          // Activity Feed View with Filters
          <div className="flex flex-col h-full overflow-hidden">
            {/* Search Bar */}
            <div className="p-3 border-b border-gray-700 flex-shrink-0">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-2.5 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search activities..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 bg-gray-800 border border-gray-700 rounded text-xs text-gray-200 placeholder-gray-500 focus:border-blue-500 outline-none"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-2.5 text-gray-500 hover:text-gray-300"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>

            {/* Filters */}
            <div className="p-2 border-b border-gray-700 flex-shrink-0">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="w-full flex items-center justify-between text-xs text-gray-400 hover:text-gray-300 px-2 py-2 rounded hover:bg-gray-800 transition"
              >
                <span>🔍 Filters</span>
                <ChevronDown size={14} className={`transform transition ${showFilters ? 'rotate-180' : ''}`} />
              </button>

              {showFilters && (
                <div className="mt-2 space-y-3 text-xs">
                  {/* Activity Type Filter */}
                  <div>
                    <label className="text-gray-400 block mb-1">Type</label>
                    <select
                      value={filters.activityType}
                      onChange={(e) => setFilters({ ...filters, activityType: e.target.value })}
                      className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1 text-gray-200 focus:border-blue-500 outline-none"
                    >
                      <option value="">All Types</option>
                      <option value="joined">Joined</option>
                      <option value="left">Left</option>
                      <option value="commit">Commits</option>
                      <option value="file">Files</option>
                      <option value="folder">Folders</option>
                      <option value="code">Code Changes</option>
                    </select>
                  </div>

                  {/* Username Filter */}
                  <div>
                    <label className="text-gray-400 block mb-1">User</label>
                    <select
                      value={filters.userName}
                      onChange={(e) => setFilters({ ...filters, userName: e.target.value })}
                      className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1 text-gray-200 focus:border-blue-500 outline-none"
                    >
                      <option value="">All Users</option>
                      {userNames.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Date Range Filter */}
                  <div>
                    <label className="text-gray-400 block mb-1">Time</label>
                    <select
                      value={filters.dateRange}
                      onChange={(e) => setFilters({ ...filters, dateRange: e.target.value })}
                      className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1 text-gray-200 focus:border-blue-500 outline-none"
                    >
                      <option value="all">All Time</option>
                      <option value="today">Today</option>
                      <option value="week">This Week</option>
                      <option value="month">This Month</option>
                    </select>
                  </div>

                  {/* Clear Filters Button */}
                  {(searchQuery || filters.activityType || filters.userName || filters.dateRange !== 'all') && (
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        setFilters({ activityType: '', userName: '', dateRange: 'all' });
                      }}
                      className="w-full text-center px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-gray-300 transition"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Activity List - Scrollable */}
            <div className="flex-1 overflow-y-auto min-h-0">
              {filteredActivities && filteredActivities.length > 0 ? (
                <div className="p-3 space-y-2">
                  {filteredActivities.map((activity, idx) => {
                    const activityKey = `${activity.type || activity.actionType}-${activity.userName}-${activity.timestamp || activity.createdAt}-${idx}`;
                    const activityType = activity.type || activity.actionType || '';
                    
                    return (
                      <div
                        key={activityKey}
                        className="p-3 bg-gray-800 rounded border border-gray-700 hover:border-gray-600 transition text-xs"
                      >
                        <div className="flex items-start gap-2">
                          <span className="text-lg mt-1 flex-shrink-0">
                            {activityType.includes('execution')
                              ? '⚡'
                              : activityType.includes('code-change') || activityType.includes('CODE_MODIFIED')
                              ? '✏️'
                              : activityType.includes('file-opened') || activityType.includes('FILE_OPENED')
                              ? '📂'
                              : activityType.includes('file-closed') || activityType.includes('FILE_CLOSED')
                              ? '📁'
                              : activityType.includes('user-joined') || activityType.includes('USER_JOINED')
                              ? '👤'
                              : activityType.includes('user-left') || activityType.includes('USER_LEFT')
                              ? '👋'
                              : activityType.includes('commit') || activityType.includes('CODE_COMMITTED')
                              ? '📦'
                              : activityType.includes('folder-created') || activityType.includes('FOLDER_CREATED')
                              ? '✨'
                              : activityType.includes('folder-deleted') || activityType.includes('FOLDER_DELETED')
                              ? '🗑️'
                              : '📝'}
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-gray-200 font-medium truncate">{activity.userName || 'Unknown'}</p>
                              <span className="text-gray-600 text-xs whitespace-nowrap">
                                {new Date(activity.timestamp || activity.createdAt).toLocaleTimeString()}
                              </span>
                            </div>
                            <p className="text-gray-400 mt-1 break-words">
                              {activity.description || (
                                activityType.includes('execution')
                                  ? `Executed ${activity.language} code ${activity.success ? '✅' : '❌'}`
                                  : activityType.includes('code-change') || activityType.includes('CODE_MODIFIED')
                                  ? 'Modified code'
                                  : activityType.includes('user-joined') || activityType.includes('USER_JOINED')
                                  ? 'Joined the project'
                                  : activityType.includes('user-left') || activityType.includes('USER_LEFT')
                                  ? 'Left the project'
                                  : activityType.includes('commit') || activityType.includes('CODE_COMMITTED')
                                  ? `Committed: "${activity.message || activity.details?.commitMessage || ''}"`
                                  : 'Activity'
                              )}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-4 text-center text-gray-500 text-sm h-full flex items-center justify-center">
                  📋 {activityFeed?.length ? 'No activities match filters' : 'No recent activity'}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeamPresence;
