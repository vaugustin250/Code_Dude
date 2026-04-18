import React, { useState, useEffect } from 'react';
import { Plus, ChevronDown, Trash2, Edit2 } from 'lucide-react';
import api from '../utils/api';

const Sidebar = ({ projects, onSelectProject, activeProjectId, onRefresh }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [showNewProject, setShowNewProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectLang, setNewProjectLang] = useState('javascript');
  const [loading, setLoading] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState('');

  useEffect(() => {
    if (!showNewProject) return;

    const fetchTemplates = async () => {
      try {
        const response = await api.get('/chat/templates');
        setTemplates(response.data.templates || []);
      } catch (error) {
        console.error('Error loading templates:', error);
      }
    };

    fetchTemplates();
  }, [showNewProject]);

  const handleCreateProject = async () => {
    if (!newProjectName.trim()) return;

    const selectedTemplate = templates.find((t) => t.id === selectedTemplateId);

    setLoading(true);
    try {
      const response = await api.post('/chat/project', {
        name: newProjectName,
        language: selectedTemplate?.language || newProjectLang,
        templateId: selectedTemplateId || undefined,
      });

      setNewProjectName('');
      setShowNewProject(false);
      setSelectedTemplateId('');
      onRefresh();
    } catch (error) {
      console.error('Error creating project:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = async (projectId, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this project?')) return;

    try {
      await api.delete(`/chat/project/${projectId}`);
      onRefresh();
    } catch (error) {
      console.error('Error deleting project:', error);
    }
  };

  return (
    <div className={`h-screen bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 ${
      isOpen ? 'w-64' : 'w-20'
    }`}>
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center">
            {isOpen && (
              <h2 className="font-bold text-lg bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">
                CodeBuddy
              </h2>
            )}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition"
            >
              <ChevronDown
                size={20}
                className={`transform transition-transform ${isOpen ? 'rotate-180' : ''}`}
              />
            </button>
          </div>
        </div>

        {/* New Project Button */}
        {isOpen && (
          <div className="p-4">
            <button
              onClick={() => setShowNewProject(!showNewProject)}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg hover:shadow-lg transition"
            >
              <Plus size={20} />
              New Project
            </button>

            {showNewProject && (
              <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg space-y-3">
                <input
                  type="text"
                  placeholder="Project name"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                />
                <select
                  value={selectedTemplateId}
                  onChange={(e) => setSelectedTemplateId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                >
                  <option value="">No template</option>
                  {templates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
                </select>
                <select
                  value={newProjectLang}
                  onChange={(e) => setNewProjectLang(e.target.value)}
                  disabled={!!selectedTemplateId}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                >
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                  <option value="java">Java</option>
                  <option value="c">C</option>
                  <option value="cpp">C++</option>
                  <option value="html">HTML</option>
                </select>
                {selectedTemplateId && (
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {templates.find((t) => t.id === selectedTemplateId)?.description}
                  </p>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={handleCreateProject}
                    disabled={loading}
                    className="flex-1 px-3 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 disabled:opacity-50 transition"
                  >
                    Create
                  </button>
                  <button
                    onClick={() => setShowNewProject(false)}
                    className="flex-1 px-3 py-2 bg-gray-300 dark:bg-gray-600 text-gray-900 dark:text-gray-100 rounded text-sm hover:bg-gray-400 transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Projects List */}
        <div className="flex-1 overflow-y-auto">
          {isOpen && (
            <div className="p-4 space-y-2">
              {projects.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-8">No projects yet</p>
              ) : (
                projects.map((project) => (
                  <div
                    key={project._id}
                    onClick={() => onSelectProject(project._id)}
                    className={`p-3 rounded-lg cursor-pointer transition group ${
                      activeProjectId === project._id
                        ? 'bg-blue-100 dark:bg-blue-900 text-blue-900 dark:text-blue-100'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-900 dark:text-gray-100'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-semibold text-sm truncate">{project.name}</h3>
                        <p className="text-xs opacity-60">{project.language}</p>
                      </div>
                      <button
                        onClick={(e) => handleDeleteProject(project._id, e)}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500 hover:text-white rounded transition"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
