import React, { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { 
  Play, Plus, Trash2, Copy, Check, AlertCircle, 
  TrendingUp, Clock, Package, Loader 
} from 'lucide-react';
import api from '../utils/api';

const ColabNotebook = ({ projectId }) => {
  const [cells, setCells] = useState([
    {
      id: 1,
      type: 'code',
      language: 'python',
      code: '# Cell 1: Python Execution\nprint("Hello from CodeDude!")\nprint("This works like Google Colab")',
      output: null,
      error: null,
      loading: false,
      executionTime: null,
      timestamp: null
    }
  ]);
  
  const [nextCellId, setNextCellId] = useState(2);
  const [globalPackages, setGlobalPackages] = useState([]);
  const [showPackageInstall, setShowPackageInstall] = useState(false);
  const [packageInput, setPackageInput] = useState('');
  const [installingPackage, setInstallingPackage] = useState(false);

  const languages = [
    'python', 'javascript', 'java', 'cpp', 'csharp', 'go', 'rust', 
    'php', 'ruby', 'bash', 'sql', 'html', 'css', 'json'
  ];

  // Add new cell
  const addCell = (afterId, type = 'code') => {
    const newCell = {
      id: nextCellId,
      type,
      language: 'python',
      code: type === 'code' ? `# Cell ${nextCellId}\n` : `# Markdown Cell\n`,
      output: null,
      error: null,
      loading: false,
      executionTime: null,
      timestamp: null
    };
    
    const index = cells.findIndex(c => c.id === afterId);
    const newCells = [
      ...cells.slice(0, index + 1),
      newCell,
      ...cells.slice(index + 1)
    ];
    
    setCells(newCells);
    setNextCellId(nextCellId + 1);
  };

  // Delete cell
  const deleteCell = (id) => {
    if (cells.length > 1) {
      setCells(cells.filter(c => c.id !== id));
    }
  };

  // Update cell code
  const updateCell = (id, field, value) => {
    setCells(cells.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  // Execute single cell
  const executeCell = async (id) => {
    const cell = cells.find(c => c.id === id);
    if (!cell) return;

    updateCell(id, 'loading', true);
    updateCell(id, 'output', null);
    updateCell(id, 'error', null);

    const startTime = performance.now();

    try {
      const response = await api.post('/compile/execute', {
        language: cell.language,
        code: cell.code,
        projectId,
      });

      const endTime = performance.now();
      const executionTime = (endTime - startTime).toFixed(2);

      if (response.data.success) {
        updateCell(id, 'output', response.data.output || '✅ Executed successfully');
        updateCell(id, 'error', null);
      } else {
        updateCell(id, 'error', response.data.output || response.data.error);
        updateCell(id, 'output', null);
      }

      updateCell(id, 'executionTime', executionTime);
      updateCell(id, 'timestamp', new Date().toLocaleTimeString());
    } catch (err) {
      const endTime = performance.now();
      updateCell(id, 'error', err.response?.data?.error || err.message || 'Execution failed');
      updateCell(id, 'executionTime', ((endTime - startTime) / 1000).toFixed(2));
    } finally {
      updateCell(id, 'loading', false);
    }
  };

  // Run all cells
  const runAllCells = async () => {
    const codeCells = cells.filter(c => c.type === 'code');
    for (const cell of codeCells) {
      await executeCell(cell.id);
      // Small delay between cells
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  };

  // Install package
  const installPackage = async () => {
    if (!packageInput.trim()) return;

    setInstallingPackage(true);
    try {
      // Create a temporary cell to execute pip install
      const installCode = `import subprocess\nimport sys\nsubprocess.check_call([sys.executable, "-m", "pip", "install", "${packageInput.trim()}"])\nprint(f"✅ {packageInput.trim()} installed successfully!")`;
      
      const response = await api.post('/compile/execute', {
        language: 'python',
        code: installCode,
        projectId,
      });

      if (response.data.success) {
        setGlobalPackages([...globalPackages, packageInput.trim()]);
        setPackageInput('');
        alert(`✅ Package "${packageInput}" installed successfully!`);
      } else {
        alert(`❌ Failed to install: ${response.data.output}`);
      }
    } catch (err) {
      alert(`❌ Error: ${err.response?.data?.error || err.message}`);
    } finally {
      setInstallingPackage(false);
      setShowPackageInstall(false);
    }
  };

  // Copy cell output
  const copyCellOutput = (id) => {
    const cell = cells.find(c => c.id === id);
    if (cell && (cell.output || cell.error)) {
      navigator.clipboard.writeText(cell.output || cell.error);
    }
  };

  // Render cell output with formatting
  const renderOutput = (output) => {
    if (!output) return null;

    // Check if it contains matplotlib figures (HTML img tags)
    if (output.includes('<img')) {
      // Remove marker text and render HTML image
      const cleanedHtml = output
        .replace(/--- MATPLOTLIB_FIGURES_START ---/g, '')
        .replace(/--- MATPLOTLIB_FIGURES_END ---/g, '')
        .replace(/Graph generated successfully/g, '')
        .trim();
      
      return (
        <div 
          className="bg-gray-50 p-3 rounded overflow-auto max-h-96"
          dangerouslySetInnerHTML={{ __html: cleanedHtml }}
        />
      );
    }

    // Try to parse JSON
    try {
      if (output.startsWith('{') || output.startsWith('[')) {
        const parsed = JSON.parse(output);
        return (
          <pre className="bg-gray-50 p-3 rounded text-xs overflow-auto max-h-96">
            {JSON.stringify(parsed, null, 2)}
          </pre>
        );
      }
    } catch (e) {
      // Not JSON, render as text
    }

    // Check if it's tabular data
    if (output.includes('\t') || output.match(/\|.*\|/)) {
      return (
        <pre className="bg-gray-50 p-3 rounded text-xs overflow-auto max-h-96 font-mono">
          {output}
        </pre>
      );
    }

    // Regular text output
    return (
      <div className="bg-gray-50 p-3 rounded text-sm overflow-auto max-h-96 whitespace-pre-wrap">
        {output}
      </div>
    );
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 bg-white rounded-lg">
      {/* Header */}
      <div className="mb-6 border-b pb-4">
        <h1 className="text-3xl font-bold text-gray-800">📓 CodeDude Notebook</h1>
        <p className="text-gray-600 mt-2">Write and execute code like Google Colab</p>
        
        {/* Toolbar */}
        <div className="flex gap-2 mt-4 flex-wrap items-center">
          <button
            onClick={runAllCells}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition font-semibold"
          >
            <Play size={18} /> Run All
          </button>
          
          <button
            onClick={() => setShowPackageInstall(!showPackageInstall)}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded transition font-semibold"
            title="Click to install Python packages (pip install)"
          >
            <Package size={18} /> 📦 Install Package
          </button>

          <button
            onClick={() => {
              const text = cells.map(c => c.code).join('\n\n---\n\n');
              navigator.clipboard.writeText(text);
              alert('✅ All cells copied!');
            }}
            className="flex items-center gap-2 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded transition"
          >
            <Copy size={18} /> Copy All
          </button>
        </div>

        {/* Package Install Dialog */}
        {showPackageInstall && (
          <div className="mt-4 p-4 bg-green-50 rounded border-2 border-green-400 shadow-lg">
            <h3 className="font-bold text-lg text-green-800 mb-3">📦 Install Python Package</h3>
            <label className="block text-sm font-semibold mb-2 text-green-900">Package Name:</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g., speech_recognition, requests, numpy, pandas, opencv-python"
                value={packageInput}
                onChange={(e) => setPackageInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && installPackage()}
                className="flex-1 px-3 py-2 border-2 border-green-300 rounded text-sm focus:outline-none focus:border-green-500"
              />
              <button
                onClick={installPackage}
                disabled={installingPackage || !packageInput.trim()}
                className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-4 py-2 rounded transition flex items-center gap-2 font-semibold"
              >
                {installingPackage ? (
                  <>
                    <Loader size={16} className="animate-spin" /> Installing...
                  </>
                ) : (
                  <>
                    <Package size={16} /> Install
                  </>
                )}
              </button>
            </div>
            <p className="text-sm text-green-700 mt-3 bg-white p-2 rounded border border-green-200">
              ℹ️ Enter the package name as you would use in: <code className="bg-gray-100 px-1">pip install package_name</code>
            </p>
          </div>
        )}

        {globalPackages.length > 0 && (
          <div className="mt-3 text-sm">
            <span className="text-gray-600">📦 Installed Packages: </span>
            <span className="text-purple-600 font-semibold">{globalPackages.join(', ')}</span>
          </div>
        )}
      </div>

      {/* Cells */}
      <div className="space-y-4">
        {cells.map((cell, index) => (
          <div key={cell.id} className="border rounded-lg overflow-hidden">
            {/* Cell Header */}
            <div className="bg-gray-100 px-4 py-2 flex items-center justify-between">
              <span className="text-sm font-mono text-gray-600">Cell {index + 1}</span>
              <div className="flex gap-2">
                {cell.loading && (
                  <Loader size={16} className="animate-spin text-blue-600" />
                )}
                {cell.executionTime && !cell.loading && (
                  <span className="text-xs text-gray-600 flex items-center gap-1">
                    <Clock size={14} /> {cell.executionTime}ms
                  </span>
                )}
              </div>
            </div>

            {/* Code Editor */}
            <div className="border-t">
              <div className="bg-white">
                <div className="flex items-center gap-2 px-4 py-2 border-b bg-gray-50">
                  <select
                    value={cell.language}
                    onChange={(e) => updateCell(cell.id, 'language', e.target.value)}
                    className="px-2 py-1 border rounded text-sm"
                  >
                    {languages.map(lang => (
                      <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </select>
                  
                  <button
                    onClick={() => executeCell(cell.id)}
                    disabled={cell.loading}
                    className="flex items-center gap-2 ml-auto bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white px-3 py-1 rounded text-sm transition"
                  >
                    <Play size={14} /> Run
                  </button>
                </div>

                <Editor
                  height="150px"
                  language={cell.language}
                  value={cell.code}
                  onChange={(value) => updateCell(cell.id, 'code', value || '')}
                  theme="light"
                  options={{
                    minimap: { enabled: false },
                    fontSize: 13,
                    lineNumbers: 'on',
                    wordWrap: 'on',
                    formatOnPaste: true,
                    formatOnType: true,
                  }}
                />
              </div>
            </div>

            {/* Output */}
            {(cell.output || cell.error) && (
              <div className={`border-t p-4 ${cell.error ? 'bg-red-50' : 'bg-green-50'}`}>
                <div className="flex items-center justify-between mb-2">
                  {cell.error ? (
                    <div className="flex items-center gap-2 text-red-700 font-semibold">
                      <AlertCircle size={16} /> Error
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-green-700 font-semibold">
                      <TrendingUp size={16} /> Output
                    </div>
                  )}
                  <button
                    onClick={() => copyCellOutput(cell.id)}
                    className="p-1 hover:bg-white rounded transition"
                  >
                    <Copy size={14} />
                  </button>
                </div>
                {cell.error ? (
                  <div className="text-red-700 text-sm">{renderOutput(cell.error)}</div>
                ) : (
                  <div className="text-green-700 text-sm">{renderOutput(cell.output)}</div>
                )}
              </div>
            )}

            {/* Cell Actions */}
            <div className="border-t bg-gray-50 px-4 py-2 flex gap-2">
              <button
                onClick={() => addCell(cell.id, 'code')}
                className="flex items-center gap-1 text-sm text-blue-600 hover:bg-blue-50 px-2 py-1 rounded transition"
              >
                <Plus size={14} /> Add Cell
              </button>
              <button
                onClick={() => deleteCell(cell.id)}
                disabled={cells.length === 1}
                className="flex items-center gap-1 text-sm text-red-600 hover:bg-red-50 px-2 py-1 rounded disabled:text-gray-400 transition"
              >
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add First Cell Button */}
      <div className="mt-6 flex justify-center">
        <button
          onClick={() => addCell(cells[cells.length - 1].id, 'code')}
          className="flex items-center gap-2 text-blue-600 hover:bg-blue-50 px-4 py-2 rounded transition"
        >
          <Plus size={18} /> New Cell
        </button>
      </div>

      {/* Footer Info */}
      <div className="mt-8 p-4 bg-blue-50 rounded border border-blue-200 text-sm text-gray-700">
        <p>💡 <strong>Tips:</strong></p>
        <ul className="mt-2 space-y-1 ml-4">
          <li>• Press <code className="bg-white px-2 py-1 rounded">Ctrl+Enter</code> to run a cell</li>
          <li>• Use "Install Package" to add Python packages dynamically</li>
          <li>• Cells execute sequentially when you click "Run All"</li>
          <li>• Output supports JSON, tables, and plain text</li>
          <li>• Code runs on local machine or cloud (Judge0/Piston) as fallback</li>
        </ul>
      </div>
    </div>
  );
};

export default ColabNotebook;
