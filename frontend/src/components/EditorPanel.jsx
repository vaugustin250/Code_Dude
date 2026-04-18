import React, { useState, useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { Play, Download, Copy, Check, GitCommit, ChevronDown, X, Package, Loader, Mic, MicOff, Sparkles } from 'lucide-react';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { MonacoBinding } from 'y-monaco';
import CommitDialog from './CommitDialog';
import CommitHistory from './CommitHistory';
import api from '../utils/api';

const EditorPanel = ({
  language,
  code,
  onCodeChange,
  onRun,
  onLanguageChange,
  loading,
  output,
  error,
  fileName,
  projectId,
  fileId,
  userId,
  userName,
  notifyCommit,
}) => {
  const [copied, setCopied] = useState(false);
  const [showCommitDialog, setShowCommitDialog] = useState(false);
  const [showCommitHistory, setShowCommitHistory] = useState(false);
  const [previousCode, setPreviousCode] = useState('');
  const [outputHeight, setOutputHeight] = useState(200);
  const [showOutput, setShowOutput] = useState(true);
  const [executionTime, setExecutionTime] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showPackageInstall, setShowPackageInstall] = useState(false);
  const [packageInput, setPackageInput] = useState('');
  const [installingPackage, setInstallingPackage] = useState(false);
  const [showAiTools, setShowAiTools] = useState(false);
  const [aiResult, setAiResult] = useState('');
  const [aiError, setAiError] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  const editorRef = useRef(null);
  const editorSubscriptionsRef = useRef([]);
  const isApplyingRemoteRef = useRef(false);
  const [isEditorReady, setIsEditorReady] = useState(false);
  const [yjsStatus, setYjsStatus] = useState('disconnected');
  const yjsRef = useRef({ doc: null, provider: null, binding: null, yText: null });
  const codeRef = useRef(code);
  const lastSavedCodeRef = useRef('');
  const saveTimeoutRef = useRef(null);
  const collaborationMode = (import.meta.env.VITE_COLLAB_MODE || 'yjs').toLowerCase();
  // Disable Yjs in development due to React StrictMode remounting issues; use Socket.IO fallback instead
  const isYjsMode = !import.meta.env.DEV && collaborationMode === 'yjs';

  useEffect(() => {
    codeRef.current = code;
  }, [code]);

  useEffect(() => {
    if (!projectId || !fileId) return undefined;

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Only persist the latest settled version to avoid hammering the backend while typing.
    saveTimeoutRef.current = setTimeout(async () => {
      if (code === lastSavedCodeRef.current) return;

      try {
        await api.put(`/projects/${projectId}/files/${fileId}/content`, {
          content: code,
        });
        lastSavedCodeRef.current = code;
      } catch (err) {
        console.warn('⚠️ Failed to persist collaborative code changes:', err.message);
      }
    }, 1500);

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [code, projectId, fileId, isYjsMode]);

  const resolveYjsUrl = () => {
    if (import.meta.env.VITE_YJS_URL) {
      return import.meta.env.VITE_YJS_URL;
    }

    const host = window.location.hostname || 'localhost';
    const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
    const port = import.meta.env.VITE_YJS_PORT || '1234';
    return `${protocol}://${host}:${port}`;
  };

  // Listen for remote code changes from other users (legacy Socket.IO sync)
  useEffect(() => {
    if (isYjsMode) return undefined;

    const applyRemoteEdits = (delta) => {
      const editor = editorRef.current;
      if (!editor || !Array.isArray(delta) || delta.length === 0) return false;

      const model = editor.getModel();
      if (!model) return false;

      try {
        isApplyingRemoteRef.current = true;
        const edits = delta.map((change) => ({
          range: change.range,
          text: change.text,
          forceMoveMarkers: true,
        }));
        model.applyEdits(edits);
        return true;
      } finally {
        isApplyingRemoteRef.current = false;
      }
    };

    const handleRemoteCodeChange = (event) => {
      const data = event.detail;
      console.log(`📥 Received code update from ${data.userName}:`, data);

      // Only update if it's for the current file
      if (fileId && data.fileId === fileId) {
        const applied = applyRemoteEdits(data.delta);
        if (applied) {
          const updatedValue = editorRef.current?.getValue() ?? '';
          onCodeChange(updatedValue, { origin: 'remote' });
          return;
        }

        if (typeof data.content === 'string') {
          if (editorRef.current) {
            try {
              isApplyingRemoteRef.current = true;
              editorRef.current.setValue(data.content);
            } finally {
              isApplyingRemoteRef.current = false;
            }
          }
          onCodeChange(data.content, { origin: 'remote' });
        }
      }
    };

    window.addEventListener('remote-code-change', handleRemoteCodeChange);
    return () => window.removeEventListener('remote-code-change', handleRemoteCodeChange);
  }, [fileId, onCodeChange, isYjsMode]);

  useEffect(() => {
    if (!isYjsMode || !isEditorReady || !projectId || !fileId) {
      return undefined;
    }

    let cancelled = false;
    let timerId = null;
    let doc = null;
    let provider = null;
    let binding = null;
    let yText = null;
    let handleYTextChange = null;

    const connectDelay = import.meta.env.DEV ? 200 : 0;

    const connectYjs = () => {
      if (cancelled) return;

      const editor = editorRef.current;
      const model = editor?.getModel();
      if (!editor || !model) return;

      doc = new Y.Doc();
      const roomName = `${projectId}:${fileId}`;
      provider = new WebsocketProvider(resolveYjsUrl(), roomName, doc, {
        connect: true,
      });

      provider.on('status', (event) => {
        setYjsStatus(event.status);
      });

      provider.awareness.setLocalStateField('user', {
        id: userId || null,
        name: userName || 'Anonymous',
      });

      yText = doc.getText('monaco');
      if (yText.length === 0) {
        const initialValue = model.getValue();
        if (initialValue) {
          yText.insert(0, initialValue);
          lastSavedCodeRef.current = initialValue;
        }
      }

      binding = new MonacoBinding(yText, model, new Set([editor]), provider.awareness);
      yjsRef.current = { doc, provider, binding, yText };

      handleYTextChange = () => {
        const value = yText.toString();
        if (value !== codeRef.current) {
          onCodeChange(value, { origin: 'yjs' });
        }
      };

      yText.observe(handleYTextChange);
      handleYTextChange();
    };

    timerId = window.setTimeout(connectYjs, connectDelay);

    return () => {
      cancelled = true;
      if (timerId) {
        clearTimeout(timerId);
      }
      if (yText && handleYTextChange) {
        yText.unobserve(handleYTextChange);
      }
      if (binding) {
        binding.destroy();
      }
      if (provider) {
        provider.destroy();
      }
      if (doc) {
        doc.destroy();
      }
      yjsRef.current = { doc: null, provider: null, binding: null, yText: null };
      setYjsStatus('disconnected');
    };
  }, [isYjsMode, isEditorReady, projectId, fileId, userId, userName, onCodeChange]);

  useEffect(() => {
    return () => {
      editorSubscriptionsRef.current.forEach((subscription) => subscription?.dispose?.());
      editorSubscriptionsRef.current = [];
    };
  }, []);

  const handleCommit = async (commitMessage) => {
    setPreviousCode(code);
    setShowCommitDialog(false);
  };

  const installPackage = async () => {
    if (!packageInput.trim()) return;

    setInstallingPackage(true);
    try {
      const response = await api.post('/compile/install-package', {
        packageName: packageInput.trim(),
        projectId,
      });

      if (response.data.success) {
        setPackageInput('');
        alert(`✅ Package "${packageInput}" installed successfully!\n\nNow you can import it in your code.`);
        setShowPackageInstall(false);
      } else {
        alert(`❌ Failed to install: ${response.data.error}\n\n${response.data.help || ''}`);
      }
    } catch (err) {
      alert(`❌ Error: ${err.response?.data?.error || err.message}`);
    } finally {
      setInstallingPackage(false);
    }
  };

  const runAiAction = async (action) => {
    setAiLoading(true);
    setAiError('');
    setAiResult('');

    try {
      if (action === 'command') {
        if (!aiPrompt.trim()) {
          setAiError('Describe what you want the AI to do first.');
          setAiLoading(false);
          return;
        }
        const response = await api.post('/ai/command', {
          prompt: aiPrompt.trim(),
          projectId,
        });
        const actions = response.data.actions || [];
        if (actions.length === 0) {
          setAiResult(response.data.message || 'No actions returned.');
          setAiLoading(false);
          return;
        }
        await executeAiActions(actions);
        setAiLoading(false);
        return;
      }

      if (action === 'code-gen') {
        if (!aiPrompt.trim()) {
          setAiError('Describe what you want to build first.');
          setAiLoading(false);
          return;
        }
        const response = await api.post('/ai/code-assist', {
          prompt: aiPrompt.trim(),
          code,
          language,
        });
        const generated = normalizeAiCode(response.data.code);
        if (!generated) {
          setAiError('AI returned empty code.');
          setAiLoading(false);
          return;
        }
        setPreviousCode(code);
        onCodeChange(generated);
        setAiResult('✅ AI code applied to the editor.');
        setAiLoading(false);
        return;
      }

      if (action === 'auto-fix') {
        const errorText = error || output;
        if (!errorText) {
          setAiError('No error output found. Run code to capture an error first.');
          setAiLoading(false);
          return;
        }
        const response = await api.post('/ai/auto-fix', {
          error: errorText,
          code,
          language,
        });
        const fixed = normalizeAiCode(response.data.fixedCode);
        if (!fixed) {
          setAiError('AI returned empty fix.');
          setAiLoading(false);
          return;
        }
        setPreviousCode(code);
        onCodeChange(fixed);
        setAiResult('✅ Applied AI fix to the editor.');
        setAiLoading(false);
        return;
      }

      if (action === 'summary') {
        if (!previousCode) {
          setAiError('No previous version found. Create a commit first to summarize changes.');
          setAiLoading(false);
          return;
        }
        const response = await api.post('/ai/pr-summary', {
          oldCode: previousCode,
          newCode: code,
          title: fileName || 'Code changes',
        });
        setAiResult(response.data.summary || 'No summary returned.');
      }

      if (action === 'tests') {
        const response = await api.post('/ai/generate-tests', {
          code,
          language,
        });
        setAiResult(response.data.tests || 'No tests returned.');
      }

      if (action === 'debug') {
        const response = await api.post('/ai/debug', {
          error: error || output || 'No error output provided',
          code,
          language,
        });
        setAiResult(response.data.advice || 'No debug advice returned.');
      }
    } catch (err) {
      setAiError(err.response?.data?.message || 'AI request failed');
    } finally {
      setAiLoading(false);
    }
  };

  const languages = [
    { value: 'javascript', label: 'JavaScript' },
    { value: 'python', label: 'Python' },
    { value: 'java', label: 'Java' },
    { value: 'cpp', label: 'C++' },
    { value: 'csharp', label: 'C#' },
    { value: 'go', label: 'Go' },
    { value: 'rust', label: 'Rust' },
    { value: 'php', label: 'PHP' },
    { value: 'ruby', label: 'Ruby' },
    { value: 'json', label: 'JSON' },
    { value: 'html', label: 'HTML' },
    { value: 'css', label: 'CSS' },
  ];

  const handleDownload = () => {
    const ext = languages.find(l => l.value === language)?.value || language;
    const element = document.createElement('a');
    const file = new Blob([code], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `code.${ext}`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleCopyOutput = () => {
    navigator.clipboard.writeText(output || error);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRunWithTimer = async () => {
    const startTime = Date.now();
    await onRun();
    const endTime = Date.now();
    setExecutionTime((endTime - startTime) / 1000);
    setShowOutput(true);
  };

  const handleMouseDown = () => {
    setIsDragging(true);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    
    const container = document.getElementById('editor-container');
    if (!container) return;
    
    const containerRect = container.getBoundingClientRect();
    const newHeight = containerRect.height - (e.clientY - containerRect.top);
    
    if (newHeight > 50 && newHeight < containerRect.height - 50) {
      setOutputHeight(newHeight);
    }
  };

  const extractBase64Images = (text) => {
    const regex = /data:image\/png;base64,([\s\S]*?)(?=")/g;
    const matches = [];
    let match;
    while ((match = regex.exec(text)) !== null) {
      const cleaned = match[1].replace(/\s+/g, '');
      if (cleaned) {
        matches.push(cleaned);
      }
    }
    return matches;
  };

  const normalizeAiCode = (text) => {
    if (!text) return '';
    const fenced = text.match(/```(?:\w+)?\s*([\s\S]*?)```/);
    const raw = fenced ? fenced[1] : text;
    return raw.trim();
  };

  const fetchProjectFiles = async () => {
    if (!projectId) return [];
    const response = await api.get(`/projects/${projectId}/files`);
    const filesData = response.data.files || response.data || [];
    return Array.isArray(filesData) ? filesData : [];
  };

  const resolveFileTarget = (files, target) => {
    if (!target) return null;
    const targetStr = String(target).toLowerCase();
    return (
      files.find((f) => f._id?.toString() === target || f.id?.toString() === target) ||
      files.find(
        (f) =>
          (f.name || f.fileName || '').toLowerCase() === targetStr ||
          (f.fileName || '').toLowerCase() === targetStr
      )
    );
  };

  const executeAiActions = async (actions = []) => {
    if (!projectId) {
      setAiError('Project context missing.');
      return;
    }

    const results = [];
    let filesCache = null;
    const ensureFiles = async () => {
      if (!filesCache) filesCache = await fetchProjectFiles();
      return filesCache;
    };

    for (const action of actions) {
      try {
        switch (action.type) {
          case 'create_file': {
            if (!action.name) {
              results.push('❌ create_file missing name');
              break;
            }
            await api.post(`/projects/${projectId}/files`, {
              name: action.name,
              type: 'file',
              content: action.content || '',
              parentFolderId: action.parentFolderId || null,
            });
            window.dispatchEvent(new CustomEvent('ai-refresh-files'));
            results.push(`✅ Created file ${action.name}`);
            break;
          }
          case 'create_folder': {
            if (!action.name) {
              results.push('❌ create_folder missing name');
              break;
            }
            await api.post(`/projects/${projectId}/files`, {
              name: action.name,
              type: 'folder',
              parentFolderId: action.parentFolderId || null,
            });
            window.dispatchEvent(new CustomEvent('ai-refresh-files'));
            results.push(`✅ Created folder ${action.name}`);
            break;
          }
          case 'delete_file': {
            const files = await ensureFiles();
            const file = resolveFileTarget(files, action.fileId || action.target || action.name);
            if (!file) {
              results.push('❌ delete_file target not found');
              break;
            }
            if (action.requiresConfirmation !== false) {
              const ok = window.confirm(`Delete file "${file.name || file.fileName}"?`);
              if (!ok) {
                results.push('⚠️ Delete cancelled');
                break;
              }
            }
            await api.delete(`/files/${file._id}`);
            window.dispatchEvent(new CustomEvent('ai-refresh-files'));
            results.push(`✅ Deleted file ${file.name || file.fileName}`);
            break;
          }
          case 'rename_file': {
            const files = await ensureFiles();
            const file = resolveFileTarget(files, action.fileId || action.target || action.name);
            if (!file || !action.newName) {
              results.push('❌ rename_file missing target or newName');
              break;
            }
            await api.put(`/files/${file._id}`, { name: action.newName });
            window.dispatchEvent(new CustomEvent('ai-refresh-files'));
            results.push(`✅ Renamed file to ${action.newName}`);
            break;
          }
          case 'open_file': {
            const files = await ensureFiles();
            const file = resolveFileTarget(files, action.fileId || action.target || action.name);
            if (!file) {
              results.push('❌ open_file target not found');
              break;
            }
            window.dispatchEvent(new CustomEvent('ai-open-file', { detail: { fileId: file._id } }));
            results.push(`✅ Opened file ${file.name || file.fileName}`);
            break;
          }
          case 'run_code': {
            await onRun();
            results.push('✅ Code executed');
            break;
          }
          case 'install_package': {
            if (!action.packageName) {
              results.push('❌ install_package missing packageName');
              break;
            }
            await api.post('/compile/install-package', {
              packageName: action.packageName,
              projectId,
            });
            results.push(`✅ Installed package ${action.packageName}`);
            break;
          }
          case 'replace_editor': {
            if (!action.content) {
              results.push('❌ replace_editor missing content');
              break;
            }
            setPreviousCode(code);
            onCodeChange(action.content);
            results.push('✅ Replaced editor content');
            break;
          }
          default:
            results.push(`⚠️ Unknown action: ${action.type}`);
        }
      } catch (err) {
        results.push(`❌ ${action.type} failed: ${err.response?.data?.message || err.message}`);
      }
    }

    setAiResult(results.join('\n'));
  };

  const initializeSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech Recognition not supported in your browser. Use Chrome, Edge, or Safari.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }

      if (event.isFinal) {
        // Insert the speech text into the editor at cursor position
        onCodeChange(code + '\n' + transcript);
        setIsListening(false);
      }
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      alert(`Speech error: ${event.error}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
  };

  const handleSpeechInput = () => {
    if (!recognitionRef.current) {
      initializeSpeechRecognition();
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
    }
  };

  const editorContainerRef = React.useRef(null);

  return (
    <div 
      ref={editorContainerRef} 
      id="editor-container"
      className="flex-1 flex flex-col bg-gray-900 relative h-full min-h-0"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Toolbar */}
      <div className="bg-gray-800 border-b border-gray-700 px-4 py-3 flex items-center justify-between flex-shrink-0 gap-4">
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400 font-semibold">Language:</span>
          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value)}
            className="px-2 py-1.5 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 outline-none text-sm font-medium hover:bg-gray-600 transition"
          >
            {languages.map((lang) => (
              <option key={lang.value} value={lang.value}>
                {lang.label}
              </option>
            ))}
          </select>
          {fileName && <span className="text-sm text-gray-300 ml-2 font-mono">📄 {fileName}</span>}
          {executionTime && <span className="text-xs text-gray-400 ml-auto">⏱️ {executionTime.toFixed(2)}s</span>}
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleRunWithTimer}
            disabled={loading}
            title="Run code (Ctrl+Enter)"
            className="px-4 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded font-semibold flex items-center gap-2 transition disabled:opacity-50 text-sm"
          >
            <Play size={16} />
            {loading ? 'Running...' : 'Run'}
          </button>
          <button
            onClick={handleSpeechInput}
            title="Speech to code"
            className={`px-4 py-1.5 rounded font-semibold flex items-center gap-2 transition text-sm ${
              isListening 
                ? 'bg-red-600 hover:bg-red-700 text-white animate-pulse' 
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {isListening ? <MicOff size={16} /> : <Mic size={16} />}
            {isListening ? 'Listening...' : '🎤 Speech'}
          </button>
          <button
            onClick={() => setShowPackageInstall(!showPackageInstall)}
            title="Install Python package"
            className="px-4 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded font-semibold flex items-center gap-2 transition text-sm"
          >
            <Package size={16} />
            📦 Install Package
          </button>
          <button
            onClick={() => setShowAiTools(!showAiTools)}
            title="AI Tools"
            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded flex items-center gap-2 transition text-sm"
          >
            <Sparkles size={16} />
            AI Tools
          </button>
          <button
            onClick={() => setShowCommitDialog(true)}
            title="Save commit"
            className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded flex items-center gap-2 transition text-sm"
          >
            <GitCommit size={16} />
            Commit
          </button>
          <button
            onClick={handleDownload}
            title="Download file"
            className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-white rounded flex items-center gap-1 transition text-sm"
          >
            <Download size={14} />
          </button>
        </div>
      </div>

      {/* Package Install Dialog */}
      {showPackageInstall && (
        <div className="bg-orange-50 border-l-4 border-orange-500 px-4 py-3 mx-4 mt-2 rounded flex items-center gap-3">
          <Package size={20} className="text-orange-600" />
          <input
            type="text"
            placeholder="e.g., speech_recognition, requests, numpy, pandas..."
            value={packageInput}
            onChange={(e) => setPackageInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && installPackage()}
            className="flex-1 px-3 py-2 border border-orange-300 rounded text-sm focus:outline-none focus:border-orange-500 bg-white"
          />
          <button
            onClick={installPackage}
            disabled={installingPackage || !packageInput.trim()}
            className="px-4 py-2 bg-orange-600 hover:bg-orange-700 disabled:bg-gray-400 text-white rounded font-semibold transition flex items-center gap-2 text-sm"
          >
            {installingPackage ? (
              <>
                <Loader size={14} className="animate-spin" /> Installing...
              </>
            ) : (
              <>
                <Package size={14} /> Install
              </>
            )}
          </button>
          <button
            onClick={() => setShowPackageInstall(false)}
            className="p-1 hover:bg-orange-200 rounded transition"
          >
            <X size={16} className="text-orange-600" />
          </button>
        </div>
      )}

      {showAiTools && (
        <div className="bg-indigo-50 border-l-4 border-indigo-500 px-4 py-3 mx-4 mt-2 rounded">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-indigo-700 font-semibold">
              <Sparkles size={18} />
              AI Tools
            </div>
            <button
              onClick={() => setShowAiTools(false)}
              className="p-1 hover:bg-indigo-100 rounded transition"
            >
              <X size={16} className="text-indigo-600" />
            </button>
          </div>

          <div className="mt-3">
            <label className="text-xs text-indigo-800 font-semibold">AI Prompt</label>
            <textarea
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Describe what you want the AI to build or change..."
              rows={3}
              className="w-full mt-1 px-3 py-2 border border-indigo-200 rounded text-xs focus:outline-none focus:border-indigo-500"
            />
            <p className="text-[11px] text-indigo-700 mt-1">
              ℹ️ AI will replace the current editor content. Use Ctrl+Z to undo.
            </p>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              onClick={() => runAiAction('command')}
              disabled={aiLoading}
              className="px-3 py-1.5 bg-indigo-700 text-white rounded text-xs font-semibold disabled:opacity-50"
            >
              Run AI Command
            </button>
            <button
              onClick={() => runAiAction('code-gen')}
              disabled={aiLoading}
              className="px-3 py-1.5 bg-indigo-600 text-white rounded text-xs font-semibold disabled:opacity-50"
            >
              Generate Code
            </button>
            <button
              onClick={() => runAiAction('auto-fix')}
              disabled={aiLoading}
              className="px-3 py-1.5 bg-indigo-600 text-white rounded text-xs font-semibold disabled:opacity-50"
            >
              Auto Fix Error
            </button>
            <button
              onClick={() => runAiAction('summary')}
              disabled={aiLoading}
              className="px-3 py-1.5 bg-indigo-600 text-white rounded text-xs font-semibold disabled:opacity-50"
            >
              Summarize Changes
            </button>
            <button
              onClick={() => runAiAction('tests')}
              disabled={aiLoading}
              className="px-3 py-1.5 bg-indigo-600 text-white rounded text-xs font-semibold disabled:opacity-50"
            >
              Generate Tests
            </button>
            <button
              onClick={() => runAiAction('debug')}
              disabled={aiLoading}
              className="px-3 py-1.5 bg-indigo-600 text-white rounded text-xs font-semibold disabled:opacity-50"
            >
              Debug Error
            </button>
          </div>

          <div className="mt-3 text-xs text-gray-700">
            {aiLoading && <p>Thinking...</p>}
            {aiError && <p className="text-red-600">{aiError}</p>}
            {aiResult && (
              <pre className="whitespace-pre-wrap text-gray-800 bg-white border border-indigo-200 rounded p-3 mt-2">
                {aiResult}
              </pre>
            )}
          </div>
        </div>
      )}

      {/* Code Editor */}
      <div className="flex-1 overflow-hidden bg-gray-900 min-h-0">
        <Editor
          height="100%"
          language={language}
          value={code}
          theme="vs-dark"
          options={{
            fontSize: 13,
            fontFamily: 'Fira Code, monospace',
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            wordWrap: 'on',
            automaticLayout: true,
            quickSuggestions: true,
            formatOnPaste: true,
            formatOnType: true,
            tabSize: 2,
            insertSpaces: true,
            useTabStops: true,
          }}
          onMount={(editor) => {
            editorRef.current = editor;
            setIsEditorReady(true);
            editor.addCommand(2048 + 3, () => handleRunWithTimer()); // Ctrl+Enter

            if (!isYjsMode) {
              const contentSubscription = editor.onDidChangeModelContent((event) => {
                if (isApplyingRemoteRef.current || event.isFlush) return;
                const value = editor.getValue();
                onCodeChange(value, { origin: 'local', delta: event.changes });
              });

              editorSubscriptionsRef.current.push(contentSubscription);
            }
          }}
        />
      </div>

      {/* Resizable Divider */}
      {showOutput && (
        <div
          onMouseDown={handleMouseDown}
          className={`h-1 bg-gray-700 hover:bg-blue-500 cursor-row-resize transition ${isDragging ? 'bg-blue-500' : ''}`}
        />
      )}

      {/* Output Panel */}
      {showOutput && (
        <div 
          className="bg-gray-800 border-t border-gray-700 flex flex-col"
          style={{ height: `${outputHeight}px` }}
        >
          {/* Output Header */}
          <div className="px-4 py-2 border-b border-gray-700 flex items-center justify-between bg-gray-750 flex-shrink-0">
            <div className="flex items-center gap-2">
              <ChevronDown size={16} className="text-gray-400" />
              <span className="text-sm font-semibold text-white">
                {error ? '❌ Error' : '✅ Output'}
              </span>
              {executionTime && (
                <span className="text-xs text-gray-400 ml-2">({executionTime.toFixed(3)}s)</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyOutput}
                className="p-1 hover:bg-gray-700 rounded transition"
                title="Copy output"
              >
                {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} className="text-gray-400" />}
              </button>
              <button
                onClick={() => setShowOutput(false)}
                className="p-1 hover:bg-gray-700 rounded transition"
                title="Close output"
              >
                <X size={14} className="text-gray-400" />
              </button>
            </div>
          </div>

          {/* Output Content */}
          <div className="flex-1 overflow-auto bg-gray-900 px-4 py-3 text-sm">
            {error ? (
              <pre className="text-red-400 font-mono whitespace-pre-wrap break-words">
                {error}
              </pre>
            ) : output ? (
              (() => {
                const images = extractBase64Images(output);
                if (images.length > 0) {
                  const cleanedText = output
                    .replace(/--- MATPLOTLIB_FIGURES_START ---/g, '')
                    .replace(/--- MATPLOTLIB_FIGURES_END ---/g, '')
                    .replace(/<GRAPH_OUTPUT_START>/g, '')
                    .replace(/<GRAPH_OUTPUT_END>/g, '')
                    .replace(/<img[\s\S]*?>/g, '')
                    .trim();

                  return (
                    <div className="space-y-3">
                      {cleanedText && (
                        <pre className="text-green-400 font-mono whitespace-pre-wrap break-words">
                          {cleanedText}
                        </pre>
                      )}
                      {images.map((img, idx) => (
                        <img
                          key={idx}
                          src={`data:image/png;base64,${img}`}
                          alt={`Plot ${idx + 1}`}
                          className="max-w-full border border-gray-700 rounded bg-white"
                        />
                      ))}
                    </div>
                  );
                }

                return (
                  <pre className="text-green-400 font-mono whitespace-pre-wrap break-words">
                    {output}
                  </pre>
                );
              })()
            ) : (
              <span className="text-gray-500 italic">Run your code to see output here...</span>
            )}
          </div>
        </div>
      )}

      {/* Show Output Button (when hidden) */}
      {!showOutput && (
        <button
          onClick={() => setShowOutput(true)}
          className="px-4 py-2 bg-gray-800 border-t border-gray-700 text-gray-300 hover:bg-gray-700 transition text-sm font-medium"
        >
          📋 Show Output Panel
        </button>
      )}

      {/* Commit Dialog */}
      <CommitDialog
        isOpen={showCommitDialog}
        onClose={() => setShowCommitDialog(false)}
        onCommitSuccess={handleCommit}
        fileId={fileId}
        projectId={projectId}
        currentCode={code}
        previousCode={previousCode}
        notifyCommit={notifyCommit}
      />

      {/* Commit History */}
      {showCommitHistory && (
        <CommitHistory
          fileId={fileId}
          onClose={() => setShowCommitHistory(false)}
        />
      )}
    </div>
  );
};

export default EditorPanel;
