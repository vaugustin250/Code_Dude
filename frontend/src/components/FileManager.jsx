import React, { useState, useEffect } from 'react';
import { Upload, Trash2, X, Download } from 'lucide-react';
import api from '../utils/api';

const FileManager = ({ projectId, onClose }) => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchFiles();
  }, [projectId]);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/chat/project/${projectId}/files`);
      setFiles(response.data.files);
    } catch (err) {
      setError('Failed to load files');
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
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setSuccess('File uploaded successfully!');
      fetchFiles();
      e.target.value = '';
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to upload file');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteFile = async (fileId) => {
    if (!window.confirm('Delete this file?')) return;

    try {
      await api.delete(`/chat/project/${projectId}/files/${fileId}`);
      setSuccess('File deleted');
      fetchFiles();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to delete file');
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-900 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Upload size={24} className="text-green-500" />
            <h2 className="text-2xl font-bold text-white">Project Files</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white"
          >
            <X size={24} />
          </button>
        </div>

        {error && (
          <div className="bg-red-500 text-white p-3 rounded mb-4">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-500 text-white p-3 rounded mb-4">
            {success}
          </div>
        )}

        <div className="mb-6 p-4 bg-gray-800 rounded-lg">
          <label className="flex items-center justify-center gap-2 cursor-pointer">
            <Upload size={20} className="text-green-500" />
            <span className="text-white font-semibold">
              {uploading ? 'Uploading...' : 'Click to Upload File'}
            </span>
            <input
              type="file"
              onChange={handleFileUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
          <p className="text-xs text-gray-400 mt-2 text-center">
            Upload code files, documents, or any project files
          </p>
        </div>

        <div className="space-y-2">
          {loading ? (
            <p className="text-gray-400">Loading files...</p>
          ) : files.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No files uploaded yet</p>
          ) : (
            files.map((file) => (
              <div
                key={file._id}
                className="flex items-center justify-between p-3 bg-gray-800 rounded hover:bg-gray-700 transition"
              >
                <div className="flex-1">
                  <p className="font-semibold text-white truncate">
                    {file.fileName}
                  </p>
                  <div className="flex items-center gap-3 text-xs text-gray-400">
                    <span>{formatFileSize(file.fileSize)}</span>
                    <span>•</span>
                    <span>
                      {new Date(file.uploadedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={file.fileUrl}
                    download
                    className="text-blue-500 hover:text-blue-400"
                    title="Download file"
                  >
                    <Download size={20} />
                  </a>
                  <button
                    onClick={() => handleDeleteFile(file._id)}
                    className="text-red-500 hover:text-red-600"
                    title="Delete file"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default FileManager;
