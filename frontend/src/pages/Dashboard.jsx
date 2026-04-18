import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import ChatBox from '../components/ChatBox';
import TeamChat from '../components/TeamChat';
import IDEWorkspace from '../components/IDEWorkspace';
import ColabNotebook from '../components/ColabNotebook';
import TeamMembers from '../components/TeamMembers';
import FileManager from '../components/FileManager';
import InvitationBanner from '../components/InvitationBanner';
import OnboardingModal from '../components/OnboardingModal';
import api from '../utils/api';

const Dashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isDark, setIsDark] = useState(false);
  const [projects, setProjects] = useState([]);
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [showFileModal, setShowFileModal] = useState(false);
  const [chatMode, setChatMode] = useState('ai'); // 'ai', 'team', 'code', or 'notebook'
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Load projects on mount
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await api.get('/chat/projects');
        setProjects(response.data.projects);
        if (response.data.projects.length > 0) {
          setActiveProjectId(response.data.projects[0]._id);
        }
      } catch (error) {
        console.error('Error fetching projects:', error);
      }
    };

    fetchProjects();
  }, []);

  useEffect(() => {
    if (projects.length === 0 && !localStorage.getItem('onboardingDismissed')) {
      setShowOnboarding(true);
    }
  }, [projects]);

  // Load messages when project changes
  useEffect(() => {
    if (!activeProjectId) return;

    const fetchMessages = async () => {
      try {
        const response = await api.get(`/chat/messages/${activeProjectId}`);
        setMessages(response.data.messages);
      } catch (error) {
        console.error('Error fetching messages:', error);
      }
    };

    fetchMessages();
  }, [activeProjectId]);

  // Apply dark mode
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  return (
    <div className="flex h-screen bg-white dark:bg-gray-950">
      <Sidebar
        projects={projects}
        onSelectProject={setActiveProjectId}
        activeProjectId={activeProjectId}
        onRefresh={() => {
          const fetchProjects = async () => {
            const response = await api.get('/chat/projects');
            setProjects(response.data.projects);
          };
          fetchProjects();
        }}
      />

      <div className="flex-1 flex flex-col">
        <Navbar
          onMenuClick={() => setSidebarOpen(!sidebarOpen)}
          isDark={isDark}
          onThemeToggle={() => setIsDark(!isDark)}
          onTeamClick={() => activeProjectId && setShowTeamModal(true)}
          onFilesClick={() => activeProjectId && setShowFileModal(true)}
          activeProjectId={activeProjectId}
        />

        {activeProjectId ? (
          <>
            {/* Chat Mode Tabs */}
            <div className="bg-gray-100 dark:bg-gray-800 border-b border-gray-300 dark:border-gray-700 flex">
              <button
                onClick={() => setChatMode('ai')}
                className={`flex-1 py-3 px-4 font-semibold text-center transition ${
                  chatMode === 'ai'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                🤖 AI Chat (CodeBuddy)
              </button>
              <button
                onClick={() => setChatMode('team')}
                className={`flex-1 py-3 px-4 font-semibold text-center transition ${
                  chatMode === 'team'
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                👥 Team Chat
              </button>
              <button
                onClick={() => setChatMode('code')}
                className={`flex-1 py-3 px-4 font-semibold text-center transition ${
                  chatMode === 'code'
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                💻 Code Editor
              </button>
              <button
                onClick={() => setChatMode('notebook')}
                className={`flex-1 py-3 px-4 font-semibold text-center transition ${
                  chatMode === 'notebook'
                    ? 'bg-orange-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                📓 Notebook (Colab)
              </button>
            </div>

            {/* Chat Content */}
            {chatMode === 'ai' ? (
              <ChatBox
                projectId={activeProjectId}
                messages={messages}
                setMessages={setMessages}
                loading={loading}
                setLoading={setLoading}
              />
            ) : chatMode === 'team' ? (
              <TeamChat
                projectId={activeProjectId}
                projectName={projects.find((p) => p._id === activeProjectId)?.name || 'Project'}
              />
            ) : chatMode === 'code' ? (
              <IDEWorkspace
                projectId={activeProjectId}
                userId={localStorage.getItem('userId') || ''}
                userName={localStorage.getItem('userName') || 'User'}
              />
            ) : (
              <div className="flex-1 overflow-auto bg-white">
                <ColabNotebook projectId={activeProjectId} />
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                No Projects Yet
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Create a new project from the sidebar to get started.
              </p>
            </div>
          </div>
        )}

        {showTeamModal && activeProjectId && (
          <TeamMembers
            projectId={activeProjectId}
            onClose={() => setShowTeamModal(false)}
          />
        )}

        {showFileModal && activeProjectId && (
          <FileManager
            projectId={activeProjectId}
            onClose={() => setShowFileModal(false)}
          />
        )}
      </div>

      <InvitationBanner />

      {showOnboarding && (
        <OnboardingModal
          onProjectCreated={(project) => {
            setProjects((prev) => [project, ...prev]);
            setActiveProjectId(project._id);
            setShowOnboarding(false);
          }}
          onClose={() => {
            localStorage.setItem('onboardingDismissed', 'true');
            setShowOnboarding(false);
          }}
        />
      )}
    </div>
  );
};

export default Dashboard;
