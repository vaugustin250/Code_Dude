import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Users } from 'lucide-react';
import api from '../utils/api';
import useCollaboration from '../hooks/useCollaboration';
import FileTree from './FileTree';
import EditorPanel from './EditorPanel';
import TeamPresence from './TeamPresence';
import FileExplorer from './FileExplorer';
import TeamInviteDialog from './TeamInviteDialog';

const IDEWorkspace = ({ projectId, userId, userName }) => {
  // State Management
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [selectedFile, setSelectedFile] = useState(null);
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [showTeamPanel, setShowTeamPanel] = useState(true);
  const [showTeamInvite, setShowTeamInvite] = useState(false);
  const [projectFiles, setProjectFiles] = useState([]);
  const autoOpenedFileRef = useRef(false);
  const editorContainerRef = useRef(null);

  // Real-time Collaboration Hook
  const {
    isConnected,
    teamPresence,
    activityFeed,
    executingUsers,
    notifyCodeChange,
    notifyCodeExecution,
    notifyFileOpen,
    notifyCommit,
    shareExecutionResult,
    socket,
  } = useCollaboration(projectId, userId, userName);
  const collaborationMode = (import.meta.env.VITE_COLLAB_MODE || 'yjs').toLowerCase();
  const isYjsMode = collaborationMode === 'yjs';

  // Get language from file extension
  const getLanguageFromExtension = (filename) => {
    if (!filename) return 'javascript';
    const ext = filename.split('.').pop().toLowerCase();
    const extMap = {
      js: 'javascript',
      jsx: 'javascript',
      ts: 'typescript',
      tsx: 'typescript',
      py: 'python',
      java: 'java',
      cpp: 'cpp',
      cc: 'cpp',
      cxx: 'cpp',
      cs: 'csharp',
      go: 'go',
      rs: 'rust',
      php: 'php',
      rb: 'ruby',
      json: 'json',
      html: 'html',
      htm: 'html',
      css: 'css',
    };
    return extMap[ext] || 'javascript';
  };

  // Load file content
  const handleFileSelect = async (file) => {
    try {
      setSelectedFile(file);
      setLoading(true);

      // Load file content from new file endpoint
      const response = await api.get(
        `/projects/${projectId}/files/${file._id}`
      );

      const fileContent = response.data.file.content || '';
      const fileLanguage = getLanguageFromExtension(file.fileName || file.name);

      setCode(fileContent);
      setLanguage(fileLanguage);
      setOutput('');
      setError('');

      // Notify team that this file is open
      notifyFileOpen?.(file._id);
    } catch (err) {
      setError(`Failed to load file: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    autoOpenedFileRef.current = false;
    setSelectedFile(null);
    setCode('');
    setLanguage('javascript');
    setOutput('');
    setError('');
  }, [projectId]);

  useEffect(() => {
    if (!projectId || autoOpenedFileRef.current) return;
    if (!projectFiles.length) return;

    const firstFile = projectFiles.find((file) => !file.isFolder) || projectFiles[0];
    if (!firstFile) return;

    autoOpenedFileRef.current = true;
    handleFileSelect(firstFile);
  }, [projectId, projectFiles]);

  useEffect(() => {
    const handleAiOpenFile = async (event) => {
      if (!projectId) return;
      const { fileId, fileName } = event.detail || {};
      if (!fileId && !fileName) return;

      try {
        const response = await api.get(`/projects/${projectId}/files`);
        const filesData = response.data.files || response.data || [];
        const files = Array.isArray(filesData) ? filesData : [];

        const target = fileId
          ? files.find((f) => f._id?.toString() === fileId)
          : files.find((f) => (f.name || f.fileName || '').toLowerCase() === fileName.toLowerCase());

        if (target) {
          handleFileSelect(target);
        }
      } catch (err) {
        console.error('AI open file failed:', err.message);
      }
    };

    window.addEventListener('ai-open-file', handleAiOpenFile);
    return () => window.removeEventListener('ai-open-file', handleAiOpenFile);
  }, [projectId]);

  // Handle code changes
  const handleCodeChange = (newCode, meta = {}) => {
    setCode(newCode);
    
    // Notify other team members of the change
    if (selectedFile && !isYjsMode && meta.origin !== 'remote' && meta.origin !== 'yjs') {
      notifyCodeChange?.(selectedFile._id, newCode, meta.delta || null);
    }
  };

  // Handle code execution
  const handleRunCode = async () => {
    try {
      setLoading(true);
      setError('');
      setOutput('');

      // Check if code contains React/JSX
      if (
        language === 'javascript' &&
        (code.includes('import React') ||
          code.includes('from "react"') ||
          code.includes("from 'react'") ||
          (code.includes('<') && code.includes('/>')))
      ) {
        setError(
          '❌ React/JSX components cannot be executed directly. This is a preview-only editor for React files.'
        );
        setLoading(false);
        return;
      }

      // Notify team about execution
      notifyCodeExecution?.(selectedFile?._id, language);

      // Execute code
      const response = await api.post('/compile/execute', {
        code,
        language,
        projectId,
      });

      const result = response.data.output;
      setOutput(result);

      // Share result with team
      shareExecutionResult?.(
        selectedFile?._id,
        result,
        response.data.success !== false,
        language
      );
    } catch (err) {
      const errorMsg =
        err.response?.data?.error || err.message || 'Failed to execute code';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Handle language change
  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
  };

  return (
    <div className="h-screen bg-gray-950 flex flex-col overflow-hidden min-h-0">
      {/* IDE Header */}
      <div className="bg-gray-900 border-b border-gray-700 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold text-white">💻 IDE Workspace</h1>
          {!isConnected && (
            <span className="text-xs bg-red-600 px-2 py-1 rounded">Offline</span>
          )}
          {isConnected && (
            <span className="text-xs bg-green-600 px-2 py-1 rounded">Live</span>
          )}
        </div>
        <div className="text-sm text-gray-400">
          {selectedFile && `📄 ${selectedFile.fileName}`}
        </div>
      </div>

      {/* Main IDE Layout */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Left Sidebar - File Explorer */}
        {showSidebar && (
          <FileExplorer
            projectId={projectId}
            onSelectFile={handleFileSelect}
            currentFileId={selectedFile?._id}
            onFilesLoaded={setProjectFiles}
          />
        )}

        {/* Toggle Sidebar Button */}
        <button
          onClick={() => setShowSidebar(!showSidebar)}
          className="w-1 hover:w-2 bg-gray-800 hover:bg-gray-700 transition cursor-col-resize flex items-center justify-center group"
          title={showSidebar ? 'Hide sidebar' : 'Show sidebar'}
        >
          <div className="opacity-0 group-hover:opacity-100 text-gray-500 text-xs">
            {showSidebar ? '◀' : '▶'}
          </div>
        </button>

        {/* Center - Code Editor */}
        <div className="flex-1 overflow-hidden bg-gray-950 min-h-0" ref={editorContainerRef}>
          <EditorPanel
            language={language}
            code={code}
            onCodeChange={handleCodeChange}
            onRun={handleRunCode}
            onLanguageChange={handleLanguageChange}
            loading={loading}
            output={output}
            error={error}
            fileName={selectedFile?.fileName}
            fileId={selectedFile?._id}
            projectId={projectId}
            userId={userId}
            userName={userName}
            notifyCommit={notifyCommit}
          />
        </div>

        {/* Toggle Team Panel Button */}
        <button
          onClick={() => setShowTeamPanel(!showTeamPanel)}
          className="w-1 hover:w-2 bg-gray-800 hover:bg-gray-700 transition cursor-col-resize flex items-center justify-center group"
          title={showTeamPanel ? 'Hide team panel' : 'Show team panel'}
        >
          <div className="opacity-0 group-hover:opacity-100 text-gray-500 text-xs">
            {showTeamPanel ? '▶' : '◀'}
          </div>
        </button>

        {/* Right Sidebar - Team Presence & Activity */}
        {showTeamPanel && (
          <div className="w-72 border-l border-gray-700 flex flex-col bg-gray-800">
            {/* Team Invite Button */}
            <div className="px-4 py-3 border-b border-gray-700">
              <button
                onClick={() => setShowTeamInvite(true)}
                className="w-full px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold flex items-center justify-center gap-2 transition text-sm"
              >
                <Users size={16} />
                Invite Teammates
              </button>
            </div>

            {/* Team Presence & Activity */}
            <div className="flex-1 overflow-auto">
              <TeamPresence
                teamPresence={teamPresence}
                activityFeed={activityFeed}
                executingUsers={executingUsers}
              />
            </div>
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="bg-gray-900 border-t border-gray-700 px-4 py-2 text-xs text-gray-500 flex items-center justify-between">
        <div>
          {selectedFile ? (
            <>
              <span>📄 {selectedFile.fileName}</span>
              <span className="ml-4">🔤 {language}</span>
            </>
          ) : (
            <span>No file selected</span>
          )}
        </div>
        <div>
          👥 {teamPresence?.length || 0} online
        </div>
      </div>

      {/* Team Invite Dialog */}
      {showTeamInvite && (
        <TeamInviteDialog
          projectId={projectId}
          onClose={() => setShowTeamInvite(false)}
          onInviteSent={() => {
            // Refresh team presence
          }}
        />
      )}
    </div>
  );
};

export default IDEWorkspace;
