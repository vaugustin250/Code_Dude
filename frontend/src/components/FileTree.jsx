import React, { useState, useEffect, useContext } from 'react';
import { ChevronRight, ChevronDown, File, Folder, Upload, Trash2, FolderPlus } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import FolderDialog from './FolderDialog';

const FileTree = ({ projectId, onFileSelect, selectedFile, onUpload, onDelete, onFolderCreated }) => {
  const { user } = useContext(AuthContext);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedFolders, setExpandedFolders] = useState(new Set());
  const [uploading, setUploading] = useState(false);
  const [showFolderDialog, setShowFolderDialog] = useState(false);
  const [currentFolderId, setCurrentFolderId] = useState(null);

  useEffect(() => {
    fetchFiles();
  }, [projectId]);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/chat/project/${projectId}/files`);
      setFiles(response.data.files || []);
    } catch (err) {
      console.error('Failed to fetch files:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('file', file);

      await api.post(`/chat/project/${projectId}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      fetchFiles();
      onUpload?.();
    } catch (err) {
      console.error('Upload failed:', err);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (fileId) => {
    const file = files.find(f => f._id === fileId);
    const itemType = file?.isFolder ? 'folder' : 'file';
    
    if (!window.confirm(`Delete this ${itemType}?`)) return;

    try {
      const userId = user?._id || localStorage.getItem('userId');
      const userName = (user?.username || user?.email) || localStorage.getItem('userName');

      // If it's a folder (has isFolder property), use folders endpoint
      if (file?.isFolder) {
        await api.delete(`/folders/delete/${fileId}`, {
          data: {
            projectId,
            folderName: file.fileName || file.name,
            userName,
            userId,
          },
        });
      } else {
        // For files, use the chat endpoint which now logs activities
        await api.delete(`/chat/project/${projectId}/files/${fileId}`, {
          data: {
            projectId,
            fileName: file.fileName || file.name,
            userName,
            userId,
          },
        });
      }
      fetchFiles();
      onDelete?.();
    } catch (err) {
      console.error(`Delete ${itemType} failed:`, err);
      alert(`Failed to delete ${itemType}: ${err.response?.data?.error || err.message}`);
    }
  };

  const handleFolderCreated = (folder) => {
    fetchFiles();
    onFolderCreated?.(folder);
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

  const getFileIcon = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase();
    if (['js', 'jsx', 'ts', 'tsx'].includes(ext)) return '📜';
    if (['py'].includes(ext)) return '🐍';
    if (['java'].includes(ext)) return '☕';
    if (['cpp', 'cc', 'cxx'].includes(ext)) return '⚙️';
    if (['go'].includes(ext)) return '🐹';
    if (['rs'].includes(ext)) return '🦀';
    if (['php'].includes(ext)) return '🐘';
    if (['rb'].includes(ext)) return '💎';
    if (['json'].includes(ext)) return '📋';
    if (['html'].includes(ext)) return '🌐';
    if (['css'].includes(ext)) return '🎨';
    return '📄';
  };

  const rootFiles = files.filter(f => !f.parentFolderId);

  return (
    <div className="h-full bg-gray-900 border-r border-gray-700 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-200">📁 Files</h3>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setCurrentFolderId(null);
                setShowFolderDialog(true);
              }}
              className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded flex items-center gap-1 transition text-xs font-medium"
              title="New folder"
            >
              <FolderPlus size={14} />
              Folder
            </button>
            <label className="cursor-pointer px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded flex items-center gap-1 transition text-xs font-medium">
              <Upload size={14} />
              Upload
              <input
                type="file"
                hidden
                onChange={handleFileUpload}
                disabled={uploading}
              />
            </label>
          </div>
        </div>
        {uploading && <div className="text-xs text-blue-400">Uploading...</div>}
      </div>

      {/* File List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="p-4 text-xs text-gray-400">Loading files...</div>
        ) : rootFiles.length === 0 ? (
          <div className="p-4 text-xs text-gray-500">No files uploaded</div>
        ) : (
          <div className="p-2 space-y-1">
            {rootFiles.map((file) =>
              file.isFolder ? (
                <div key={file._id}>
                  {/* Folder */}
                  <button
                    onClick={() => toggleFolder(file._id)}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded hover:bg-gray-800 transition text-gray-300 group"
                  >
                    {expandedFolders.has(file._id) ? (
                      <ChevronDown size={16} />
                    ) : (
                      <ChevronRight size={16} />
                    )}
                    <Folder size={16} className="text-yellow-500" />
                    <span className="text-sm flex-1">{file.name}</span>
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(`Delete folder "${file.name}"?`)) {
                          handleDelete(file._id);
                        }
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-600 rounded transition cursor-pointer"
                      title="Delete folder"
                    >
                      <Trash2 size={14} />
                    </div>
                  </button>

                  {/* Folder Contents */}
                  {expandedFolders.has(file._id) && (
                    <div className="ml-4 border-l border-gray-700 py-2">
                      {/* Upload button inside folder */}
                      <label className="px-4 py-2 cursor-pointer flex items-center gap-2 text-gray-400 hover:text-green-400 hover:bg-gray-800 rounded mx-2 mb-2 transition text-xs font-medium">
                        <Upload size={14} />
                        Upload to folder
                        <input
                          type="file"
                          hidden
                          onChange={(e) => {
                            const uploadedFile = e.target.files?.[0];
                            if (uploadedFile) {
                              // Create FormData with parentFolderId
                              const formData = new FormData();
                              formData.append('file', uploadedFile);
                              formData.append('parentFolderId', file._id);
                              
                              setUploading(true);
                              api.post(`/chat/project/${projectId}/upload`, formData, {
                                headers: { 'Content-Type': 'multipart/form-data' },
                              }).then(() => {
                                fetchFiles();
                              }).catch(err => {
                                console.error('Upload failed:', err);
                              }).finally(() => {
                                setUploading(false);
                                e.target.value = '';
                              });
                            }
                          }}
                          disabled={uploading}
                        />
                      </label>

                      {/* Files in folder */}
                      {files
                        .filter(f => f.parentFolderId === file._id)
                        .map(childFile => (
                          <div
                            key={childFile._id}
                            className={`flex items-center gap-2 px-3 py-2 rounded cursor-pointer group transition mx-2 ${
                              selectedFile?._id === childFile._id
                                ? 'bg-blue-600 text-white'
                                : 'text-gray-300 hover:bg-gray-800'
                            }`}
                            onClick={() => onFileSelect(childFile)}
                          >
                            <span className="text-lg">{getFileIcon(childFile.fileName)}</span>
                            <span className="text-sm flex-1 truncate">{childFile.fileName}</span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(childFile._id);
                              }}
                              className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-600 rounded transition"
                              title="Delete file"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))}
                      
                      {/* Empty state */}
                      {files.filter(f => f.parentFolderId === file._id).length === 0 && (
                        <div className="px-4 py-2 text-xs text-gray-500">No files yet</div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div
                  key={file._id}
                  className={`flex items-center gap-2 px-3 py-2 rounded cursor-pointer group transition ${
                    selectedFile?._id === file._id
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:bg-gray-800'
                  }`}
                  onClick={() => onFileSelect(file)}
                >
                  <span className="text-lg">{getFileIcon(file.fileName)}</span>
                  <span className="text-sm flex-1 truncate">{file.fileName}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(file._id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-600 rounded transition"
                    title="Delete file"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              )
            )}
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="p-3 border-t border-gray-700 text-xs text-gray-500">
        {rootFiles.length} item{rootFiles.length !== 1 ? 's' : ''}
      </div>

      {/* Folder Dialog */}
      <FolderDialog
        isOpen={showFolderDialog}
        onClose={() => setShowFolderDialog(false)}
        onFolderCreated={handleFolderCreated}
        projectId={projectId}
        parentFolderId={currentFolderId}
      />
    </div>
  );
};

export default FileTree;
