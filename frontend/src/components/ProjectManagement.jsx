import React, { useState } from 'react';
import { GitBranch, AlertCircle, Tag, Link2 } from 'lucide-react';
import BranchManager from './BranchManager';
import IssueTracker from './IssueTracker';
import ReleaseManager from './ReleaseManager';
import WebhookManager from './WebhookManager';

const ProjectManagement = ({ projectId }) => {
  const [activeTab, setActiveTab] = useState('branches');

  const tabs = [
    {
      id: 'branches',
      label: 'Branches',
      icon: GitBranch,
      color: 'text-blue-400',
      component: BranchManager
    },
    {
      id: 'issues',
      label: 'Issues',
      icon: AlertCircle,
      color: 'text-yellow-400',
      component: IssueTracker
    },
    {
      id: 'releases',
      label: 'Releases',
      icon: Tag,
      color: 'text-purple-400',
      component: ReleaseManager
    },
    {
      id: 'webhooks',
      label: 'Webhooks',
      icon: Link2,
      color: 'text-green-400',
      component: WebhookManager
    }
  ];

  const currentTab = tabs.find(t => t.id === activeTab);
  const CurrentComponent = currentTab?.component;

  return (
    <div className="min-h-screen bg-gray-950">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-gray-900 border-b border-gray-800 p-6">
          <h1 className="text-3xl font-bold text-white mb-4">Project Management</h1>
          
          {/* Tab Navigation */}
          <div className="flex gap-2 border-b border-gray-800">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-3 border-b-2 transition flex items-center gap-2 ${
                    activeTab === tab.id
                      ? `border-blue-500 text-white bg-gray-800`
                      : `border-transparent text-gray-400 hover:text-gray-200`
                  }`}
                >
                  <Icon className={`w-4 h-4 ${activeTab === tab.id ? tab.color : ''}`} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {CurrentComponent && <CurrentComponent projectId={projectId} />}
        </div>
      </div>
    </div>
  );
};

export default ProjectManagement;
