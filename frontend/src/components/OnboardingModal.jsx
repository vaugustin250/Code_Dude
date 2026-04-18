import React, { useEffect, useState } from 'react';
import api from '../utils/api';

const OnboardingModal = ({ onProjectCreated, onClose }) => {
  const [templates, setTemplates] = useState([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [projectName, setProjectName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const response = await api.get('/chat/templates');
        setTemplates(response.data.templates || []);
      } catch (error) {
        console.error('Error loading templates:', error);
      }
    };

    fetchTemplates();
  }, []);

  const handleCreate = async () => {
    if (!projectName.trim()) return;

    setLoading(true);
    try {
      const response = await api.post('/chat/project', {
        name: projectName.trim(),
        templateId: selectedTemplateId || undefined,
      });
      onProjectCreated?.(response.data.project);
      onClose?.();
    } catch (error) {
      console.error('Error creating project:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl w-full max-w-lg p-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Welcome to CodeBuddy</h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Create your first project to get started.</p>

        <div className="mt-4 space-y-3">
          <input
            type="text"
            placeholder="Project name"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm"
          />

          <select
            value={selectedTemplateId}
            onChange={(e) => setSelectedTemplateId(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm"
          >
            <option value="">Start from scratch</option>
            {templates.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name}
              </option>
            ))}
          </select>

          {selectedTemplateId && (
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {templates.find((t) => t.id === selectedTemplateId)?.description}
            </p>
          )}
        </div>

        <div className="mt-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded text-sm font-semibold"
          >
            Maybe later
          </button>
          <button
            onClick={handleCreate}
            disabled={loading || !projectName.trim()}
            className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm font-semibold disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create project'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OnboardingModal;
