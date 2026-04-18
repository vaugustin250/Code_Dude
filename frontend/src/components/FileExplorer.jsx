import React, { useState, useEffect } from 'react';
import { ChevronRight, ChevronDown, File, Folder, Plus, Trash2, Edit2 } from 'lucide-react';
import api from '../utils/api';

const FileExplorer = ({ projectId, onSelectFile, currentFileId, onFilesLoaded }) => {
  const [files, setFiles] = useState([]);
  const [expandedFolders, setExpandedFolders] = useState(new Set());
  const [renamingId, setRenamingId] = useState(null);
  const [newName, setNewName] = useState('');
  const [loading, setLoading] = useState(true);

  // Fetch files on mount and when projectId changes
  useEffect(() => {
    if (!projectId) return;
    loadFiles();
  }, [projectId]);

  useEffect(() => {
    const handleRefresh = () => {
      if (projectId) {
        loadFiles();
      }
    };
    window.addEventListener('ai-refresh-files', handleRefresh);
    return () => window.removeEventListener('ai-refresh-files', handleRefresh);
  }, [projectId]);

  const loadFiles = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/projects/${projectId}/files`);
      const filesData = response.data.files || response.data || [];
      const nextFiles = Array.isArray(filesData) ? filesData : [];
      setFiles(nextFiles);
      onFilesLoaded?.(nextFiles);
    } catch (error) {
      console.error('Error loading files:', error);
      setFiles([]);
      onFilesLoaded?.([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleFolder = (folderId) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId);
    } else {
      newExpanded.add(folderId);
    }
    setExpandedFolders(newExpanded);
  };

  const createNewFile = async () => {
    const fileName = prompt('Enter file name (e.g., main.py)');
    if (!fileName) return;

    try {
      const response = await api.post(`/projects/${projectId}/files`, {
        name: fileName,
        type: 'file',
        content: '',
      });
      loadFiles();
    } catch (error) {
      console.error('Error creating file:', error);
      alert('Error creating file: ' + (error.response?.data?.message || error.message));
    }
  };

  const createNewFolder = async () => {
    const folderName = prompt('Enter folder name');
    if (!folderName) return;

    try {
      const response = await api.post(`/projects/${projectId}/files`, {
        name: folderName,
        type: 'folder',
      });
      loadFiles();
    } catch (error) {
      console.error('Error creating folder:', error);
      alert('Error creating folder: ' + (error.response?.data?.message || error.message));
    }
  };

  const deleteFile = async (fileId) => {
    if (!window.confirm('Delete this file?')) return;

    try {
      await api.delete(`/files/${fileId}`);
      loadFiles();
    } catch (error) {
      console.error('Error deleting file:', error);
      alert('Error deleting file: ' + (error.response?.data?.message || error.message));
    }
  };

  const startRename = (file) => {
    setRenamingId(file._id);
    setNewName(file.name);
  };

  const saveRename = async (fileId) => {
    if (!newName.trim()) return;

    try {
      await api.put(`/files/${fileId}`, { name: newName });
      setRenamingId(null);
      loadFiles();
    } catch (error) {
      console.error('Error renaming file:', error);
      alert('Error renaming file: ' + (error.response?.data?.message || error.message));
    }
  };

  // Render file tree recursively
  const renderFileTree = (items, parentId = null) => {
    return items
      .filter((item) => item.parentFolderId === parentId)
      .map((item) => {
        const isFolder = item.type === 'folder';
        const isExpanded = expandedFolders.has(item._id);
        const isRenaming = renamingId === item._id;

        return (
          <div key={item._id}>
            <div
              className={`flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-gray-700 rounded text-sm group ${
                currentFileId === item._id ? 'bg-blue-900 bg-opacity-50' : ''
              }`}
              onClick={() => {
                if (isFolder) {
                  toggleFolder(item._id);
                } else {
                  onSelectFile(item);
                }
              }}
            >
              {isFolder && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFolder(item._id);
                  }}
                  className="p-0 hover:bg-gray-600 rounded"
                >
                  {isExpanded ? (
                    <ChevronDown size={16} />
                  ) : (
                    <ChevronRight size={16} />
                  )}
                </button>
              )}

              {!isFolder && <div className="w-4" />}

              {isFolder ? (
                <Folder size={16} className="text-yellow-500" />
              ) : (
                <File size={16} className="text-gray-400" />
              )}

              {isRenaming ? (
                <input
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onBlur={() => saveRename(item._id)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') saveRename(item._id);
                  }}
                  className="flex-1 px-2 py-1 bg-gray-600 text-white rounded text-xs outline-none"
                />
              ) : (
                <span className="flex-1 truncate text-gray-300">{item.name}</span>
              )}

              <div className="hidden group-hover:flex gap-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    startRename(item);
                  }}
                  className="p-1 hover:bg-gray-600 rounded"
                  title="Rename"
                >
                  <Edit2 size={12} className="text-gray-400" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteFile(item._id);
                  }}
                  className="p-1 hover:bg-red-700 rounded"
                  title="Delete"
                >
                  <Trash2 size={12} className="text-red-400" />
                </button>
              </div>
            </div>

            {isFolder && isExpanded && renderFileTree(items, item._id)}
          </div>
        );
      });
  };

  return (
    <div className="w-64 bg-gray-800 border-r border-gray-700 flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-700 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-200">Files</h3>
        <div className="flex gap-1">
          <button
            onClick={createNewFile}
            title="New File"
            className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-gray-200"
          >
            <Plus size={14} />
          </button>
          <button
            onClick={createNewFolder}
            title="New Folder"
            className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-gray-200"
          >
            <Folder size={14} />
          </button>
        </div>
      </div>

      {/* File Tree */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
            Loading files...
          </div>
        ) : files.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-gray-500 text-xs text-center px-2">
            No files yet. Create one!
          </div>
        ) : (
          <div className="py-2">{renderFileTree(files)}</div>
        )}
      </div>
    </div>
  );
};

export default FileExplorer;
