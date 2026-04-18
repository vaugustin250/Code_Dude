import React, { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { Play, Download, Trash2, Copy, Check, FileText, Clock, Share2 } from 'lucide-react';
import api from '../utils/api';

const CodeEditor = ({ projectId }) => {
  // Get default code template for each language
  const getDefaultCode = (lang) => {
    const templates = {
      javascript: `// JavaScript\nconsole.log('Hello, World!');\nfor (let i = 0; i < 3; i++) {\n  console.log(i + 1);\n}`,
      python: `# Python\nprint('Hello, World!')\nfor i in range(3):\n    print(i + 1)`,
      java: `// Java\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n        for (int i = 0; i < 3; i++) {\n            System.out.println(i + 1);\n        }\n    }\n}`,
      cpp: `// C++\n#include <iostream>\nusing namespace std;\nint main() {\n    cout << "Hello, World!" << endl;\n    return 0;\n}`,
      csharp: `// C#\nusing System;\nclass Program {\n    static void Main() {\n        Console.WriteLine("Hello, World!");\n    }\n}`,
      go: `// Go\npackage main\nimport "fmt"\nfunc main() {\n    fmt.Println("Hello, World!")\n}`,
      rust: `// Rust\nfn main() {\n    println!("Hello, World!");\n}`,
      php: `<?php\necho "Hello, World!\\n";\n?>`,
      ruby: `# Ruby\nputs "Hello, World!"\n3.times { |i| puts i + 1 }`,
      json: `{\n  "message": "Hello, World!",\n  "count": 3\n}`,
      html: `<!DOCTYPE html>\n<html>\n<head>\n  <title>Hello World</title>\n</head>\n<body>\n  <h1>Hello, World!</h1>\n</body>\n</html>`,
      css: `body {\n  background-color: #f0f0f0;\n  font-family: Arial;\n}\nh1 {\n  color: #333;\n}`,
      xml: `<?xml version="1.0" encoding="UTF-8"?>\n<root>\n  <message>Hello, World!</message>\n</root>`,
      yaml: `message: Hello, World!\ncount: 3\nitems:\n  - first\n  - second\n  - third`,
      sql: `SELECT 'Hello, World!' as message;\n-- Comment: This will display Hello, World!`,
      bash: `#!/bin/bash\necho "Hello, World!"\nfor i in {1..3}; do\n  echo $i\ndone`,
    };
    return templates[lang] || `// ${lang}`;
  };

  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState(getDefaultCode('javascript'));
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [projectFiles, setProjectFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [executionHistory, setExecutionHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [executionTime, setExecutionTime] = useState(null);
  const editorRef = useRef(null);

  const languages = [
    // Web Languages
    { value: 'javascript', label: 'JavaScript' },
    { value: 'html', label: 'HTML' },
    { value: 'css', label: 'CSS' },
    { value: 'php', label: 'PHP' },
    
    // Dynamic Languages
    { value: 'python', label: 'Python' },
    { value: 'ruby', label: 'Ruby' },
    
    // Compiled Languages
    { value: 'java', label: 'Java' },
    { value: 'cpp', label: 'C++' },
    { value: 'csharp', label: 'C#' },
    { value: 'go', label: 'Go' },
    { value: 'rust', label: 'Rust' },
    
    // Data & Config
    { value: 'json', label: 'JSON' },
    { value: 'xml', label: 'XML' },
    { value: 'yaml', label: 'YAML' },
    { value: 'sql', label: 'SQL' },
    
    // Shell
    { value: 'bash', label: 'Bash' },
  ];

  // Fetch project files on mount
  useEffect(() => {
    if (projectId) {
      fetchProjectFiles();
    }
  }, [projectId]);

  // Add keyboard shortcut for running code (Ctrl+Enter or Cmd+Enter)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleRunCode();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [code, language, projectId]);

  const fetchProjectFiles = async () => {
    try {
      setLoadingFiles(true);
      const response = await api.get(`/chat/project/${projectId}/files`);
      setProjectFiles(response.data.files || []);
    } catch (err) {
      console.error('Failed to fetch project files:', err);
      setProjectFiles([]);
    } finally {
      setLoadingFiles(false);
    }
  };

  // Load file content into editor
  const loadFileToEditor = async (file) => {
    try {
      setSelectedFile(file);
      setLoading(true);
      
      // Fetch file content
      const response = await api.get(`/chat/project/${projectId}/file/${file._id}`);
      const fileContent = response.data.content;
      const fileLanguage = getLanguageFromExtension(file.fileName || file.name);
      
      setCode(fileContent);
      setLanguage(fileLanguage);
      setOutput('');
      setError('');
      
      setLoading(false);
    } catch (err) {
      setError(`Failed to load file: ${err.message}`);
      setLoading(false);
    }
  };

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
      xml: 'xml',
      yaml: 'yaml',
      yml: 'yaml',
      sql: 'sql',
      html: 'html',
      htm: 'html',
      css: 'css',
      bash: 'bash',
      sh: 'bash',
    };
    return extMap[ext] || 'javascript';
  };

  const handleRunCode = async () => {
    try {
      setLoading(true);
      setError('');
      setOutput('');
      setExecutionTime(null);

      // Check if code contains React/JSX imports or JSX syntax
      if (language === 'javascript' && (code.includes('import React') || code.includes('from "react"') || code.includes("from 'react'") || code.includes('<') && code.includes('/>') || code.includes('export default'))) {
        setError('❌ React/JSX components cannot be executed directly. This is a preview-only editor for React files. To run JSX code, you need a React project setup with a bundler (Webpack, Vite, etc.)');
        setLoading(false);
        return;
      }

      const startTime = performance.now();

      const response = await api.post('/compile/execute', {
        code,
        language,
        projectId,
      });

      const endTime = performance.now();
      const executionDuration = (endTime - startTime).toFixed(2);
      setExecutionTime(executionDuration);

      const result = response.data.output || 'Code executed successfully!';
      setOutput(result);

      // Add to execution history
      const historyEntry = {
        id: Date.now(),
        language,
        code: code.substring(0, 100) + (code.length > 100 ? '...' : ''),
        output: result.substring(0, 100) + (result.length > 100 ? '...' : ''),
        timestamp: new Date().toLocaleTimeString(),
        executionTime: executionDuration,
        success: !response.data.error,
      };
      setExecutionHistory((prev) => [historyEntry, ...prev.slice(0, 9)]); // Keep last 10

    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || 'Failed to execute code';
      setError(errorMsg);
      setOutput('');
      
      // Add failed execution to history
      const historyEntry = {
        id: Date.now(),
        language,
        code: code.substring(0, 100) + (code.length > 100 ? '...' : ''),
        output: errorMsg.substring(0, 100) + (errorMsg.length > 100 ? '...' : ''),
        timestamp: new Date().toLocaleTimeString(),
        success: false,
      };
      setExecutionHistory((prev) => [historyEntry, ...prev.slice(0, 9)]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearCode = () => {
    if (window.confirm('Clear all code?')) {
      setCode('');
      setOutput('');
      setError('');
    }
  };

  const handleCopyOutput = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getFileExtension = (lang) => {
    const ext = { javascript: 'js', python: 'py', java: 'java', cpp: 'cpp', csharp: 'cs', go: 'go', rust: 'rs', php: 'php', ruby: 'rb', json: 'json', html: 'html', css: 'css' }[language] || language;
    return ext;
  };

  const handleDownloadCode = () => {
    const element = document.createElement('a');
    const file = new Blob([code], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `code.${getFileExtension(language)}`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="flex flex-col h-full bg-gray-900 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gray-800 p-4 border-b border-gray-700 flex items-center justify-between">
        <div className="flex items-center gap-4 flex-1">
          <h2 className="text-lg font-bold text-white">💻 Code Editor</h2>
          <select
            value={language}
            onChange={(e) => {
              const newLang = e.target.value;
              setLanguage(newLang);
              setCode(getDefaultCode(newLang));
              setOutput('');
              setError('');
            }}
            className="px-3 py-1 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 outline-none text-sm"
          >
            {languages.map((lang) => (
              <option key={lang.value} value={lang.value}>
                {lang.label}
              </option>
            ))}
          </select>

          {/* File Selector Dropdown */}
          {projectFiles.length > 0 && (
            <div className="relative">
              <button className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded flex items-center gap-2 text-sm transition">
                <FileText size={16} />
                Load File ({projectFiles.length})
              </button>
              <div className="absolute top-full left-0 mt-1 bg-gray-700 rounded border border-gray-600 shadow-lg z-50 min-w-max max-h-60 overflow-y-auto">
                {projectFiles.map((file) => (
                  <button
                    key={file._id}
                    onClick={() => loadFileToEditor(file)}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-600 flex items-center gap-2 border-b border-gray-600 last:border-0 ${
                      selectedFile?._id === file._id ? 'bg-indigo-600' : 'text-gray-300'
                    }`}
                  >
                    <FileText size={14} />
                    {file.fileName || file.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleRunCode}
            disabled={loading}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded flex items-center gap-2 transition disabled:opacity-50"
            title="Run code (Ctrl+Enter)"
          >
            <Play size={18} />
            {loading ? 'Running...' : 'Run'}
          </button>
          {executionHistory.length > 0 && (
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded flex items-center gap-2 transition relative"
              title="View execution history"
            >
              <Clock size={18} />
              <span className="text-xs bg-indigo-900 rounded-full px-2">{executionHistory.length}</span>
            </button>
          )}
          <button
            onClick={handleDownloadCode}
            className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded flex items-center gap-2 transition"
            title="Download code"
          >
            <Download size={18} />
          </button>
          <button
            onClick={handleClearCode}
            className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded flex items-center gap-2 transition"
            title="Clear code"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden flex gap-4 p-4">
        {/* Editor */}
        <div className="flex-1 border border-gray-700 rounded overflow-hidden">
          <Editor
            height="100%"
            language={language}
            value={code}
            onChange={(value) => setCode(value || '')}
            theme="vs-dark"
            onMount={(editor) => {
              editorRef.current = editor;
            }}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              wordWrap: 'on',
              scrollBeyondLastLine: false,
              formatOnPaste: true,
              formatOnType: true,
              // Enable JSX support
              'javascript.validate.enable': true,
              'javascript.suggest.enabled': true,
            }}
          />
        </div>

        {/* Execution History Sidebar */}
        {showHistory && (
          <div className="w-72 border border-gray-700 rounded overflow-hidden bg-gray-900 flex flex-col">
            <div className="bg-gray-800 p-3 border-b border-gray-700">
              <h3 className="text-white font-semibold text-sm">📜 Execution History</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-2">
              {executionHistory.length === 0 ? (
                <p className="text-gray-500 text-xs p-2">No executions yet</p>
              ) : (
                executionHistory.map((entry) => (
                  <div
                    key={entry.id}
                    onClick={() => {
                      setCode(entry.code);
                      setLanguage(entry.language);
                    }}
                    className={`p-2 rounded cursor-pointer hover:bg-gray-700 transition border-l-2 ${
                      entry.success ? 'border-green-500 bg-green-950' : 'border-red-500 bg-red-950'
                    }`}
                  >
                    <div className="text-xs text-gray-300 mb-1">
                      {entry.timestamp}
                      {entry.executionTime && <span className="ml-2 text-gray-500">⏱️ {entry.executionTime}ms</span>}
                    </div>
                    <div className="text-xs font-mono text-gray-400 truncate">{entry.code}</div>
                    <div className={`text-xs mt-1 ${entry.success ? 'text-green-400' : 'text-red-400'}`}>
                      {entry.success ? '✅' : '❌'} {entry.output}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Output */}
        <div className="flex-1 flex flex-col border border-gray-700 rounded overflow-hidden bg-gray-950">
          <div className="bg-gray-800 p-3 border-b border-gray-700 flex items-center justify-between">
            <div>
              <h3 className="text-white font-semibold">Output</h3>
              {executionTime && <p className="text-xs text-gray-400">Execution time: {executionTime}ms</p>}
            </div>
            {output && (
              <button
                onClick={handleCopyOutput}
                className="text-gray-400 hover:text-blue-400 transition flex items-center gap-1"
                title="Copy output"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            )}
          </div>

          <div className="flex-1 overflow-auto p-4 font-mono text-sm">
            {error ? (
              <div className="text-red-400">
                <p className="font-semibold mb-2">❌ Error:</p>
                <pre className="whitespace-pre-wrap break-words text-xs">{error}</pre>
              </div>
            ) : output ? (
              <div>
                {output.includes('<img') ? (
                  // Remove marker text and render HTML image
                  <div 
                    className="p-3 overflow-auto max-h-96"
                    dangerouslySetInnerHTML={{ 
                      __html: output
                        .replace(/--- MATPLOTLIB_FIGURES_START ---/g, '')
                        .replace(/--- MATPLOTLIB_FIGURES_END ---/g, '')
                        .replace(/Graph generated successfully/g, '')
                        .trim()
                    }}
                  />
                ) : (
                  // Render plain text output
                  <div className="text-green-400">
                    <p className="font-semibold mb-2">✅ Output:</p>
                    <pre className="whitespace-pre-wrap break-words text-xs">{output}</pre>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-gray-500 text-xs">
                Click "Run" to execute code and see output here... (or press <kbd className="bg-gray-800 px-2 py-1 rounded text-xs">Ctrl+Enter</kbd>)
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodeEditor;
