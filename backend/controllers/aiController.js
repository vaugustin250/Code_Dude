const Project = require('../models/Project');
const CodeFile = require('../models/CodeFile');
const deepseekClient = require('../utils/deepseekClient');
const { readProjectFiles } = require('../utils/fileReader');
const { generateDiff } = require('../utils/diffGenerator');

const buildRepoContext = async (projectId) => {
  const project = await Project.findById(projectId);
  if (!project) return { project: null, filesContext: 'No files', fileCount: 0 };

  const codeFiles = await CodeFile.find({ projectId, isFolder: false }).lean();
  const combinedFiles = [...(project.files || []), ...(codeFiles || [])];
  const fileContents = await readProjectFiles(combinedFiles, { includeLineNumbers: true });

  let filesContext = 'No files';
  if (fileContents.length > 0) {
    filesContext = fileContents
      .map(
        (f) =>
          `📄 ${f.fileName} (${f.language}):\n${'```' + f.language}\n${f.content}\n${'```'}`
      )
      .join('\n\n');
  }

  return {
    project,
    filesContext,
    fileCount: fileContents.length,
  };
};

const buildFileIndex = async (projectId) => {
  const project = await Project.findById(projectId).lean();
  if (!project) return { project: null, files: [] };

  const codeFiles = await CodeFile.find({ projectId }).lean();

  const projectFiles = (project.files || []).map((file) => ({
    id: file._id?.toString(),
    name: file.fileName || file.name,
    type: 'file',
    parentFolderId: null,
    source: 'project.files',
  }));

  const codeFileItems = (codeFiles || []).map((file) => ({
    id: file._id?.toString(),
    name: file.name || file.fileName,
    type: file.isFolder ? 'folder' : 'file',
    parentFolderId: file.parentFolderId ? file.parentFolderId.toString() : null,
    source: 'codefile',
  }));

  return {
    project,
    files: [...projectFiles, ...codeFileItems],
  };
};

exports.repoAnswer = async (req, res) => {
  try {
    const { projectId, question } = req.body;

    if (!projectId || !question) {
      return res.status(400).json({ message: 'projectId and question are required' });
    }

    const { project, filesContext, fileCount } = await buildRepoContext(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const systemPrompt = `You are CodeBuddy AI — a senior engineer helping a team.\n\nProvide concise, actionable answers grounded in the project code.\nIf you reference code, include citations using [file:line].`;

    const response = await deepseekClient.chat(
      question,
      [],
      {
        projectName: project.name,
        language: project.language,
        fileContents: filesContext,
        fileCount,
      },
      { systemPrompt, citations: true }
    );

    res.status(200).json({ answer: response });
  } catch (error) {
    res.status(500).json({ message: 'Repo AI failed', error: error.message });
  }
};

exports.prSummary = async (req, res) => {
  try {
    const { diff, oldCode, newCode, title = 'Untitled Change' } = req.body;

    let diffText = diff;
    if (!diffText && typeof oldCode === 'string' && typeof newCode === 'string') {
      const generated = generateDiff(oldCode, newCode);
      diffText = generated.changes
        .map((change) => {
          if (change.type === 'add') return `+${change.lineNumber}: ${change.content}`;
          if (change.type === 'remove') return `-${change.lineNumber}: ${change.content}`;
          return `~${change.lineNumber}: ${change.oldContent} -> ${change.newContent}`;
        })
        .join('\n');
    }

    if (!diffText) {
      return res.status(400).json({ message: 'diff or oldCode/newCode are required' });
    }

    const systemPrompt = `You are CodeBuddy AI — a staff engineer writing PR summaries.\nReturn a summary, key risks, and suggested tests. Keep it concise and structured.`;

    const response = await deepseekClient.chat(
      `Summarize the following change titled "${title}":\n\n${diffText}`,
      [],
      {},
      { systemPrompt }
    );

    res.status(200).json({ summary: response });
  } catch (error) {
    res.status(500).json({ message: 'PR summary failed', error: error.message });
  }
};

exports.generateTests = async (req, res) => {
  try {
    const { code, language = 'python', framework } = req.body;

    if (!code) {
      return res.status(400).json({ message: 'code is required' });
    }

    const systemPrompt = `You are CodeBuddy AI — a testing expert.\nGenerate high-quality tests with clear names and edge cases.\nUse ${framework || 'the most common testing framework'} for ${language}.`;

    const response = await deepseekClient.chat(
      `Generate tests for the following ${language} code:\n\n${code}`,
      [],
      {},
      { systemPrompt }
    );

    res.status(200).json({ tests: response });
  } catch (error) {
    res.status(500).json({ message: 'Test generation failed', error: error.message });
  }
};

exports.debugAssist = async (req, res) => {
  try {
    const { error: errorText, code, language = 'python' } = req.body;

    if (!errorText) {
      return res.status(400).json({ message: 'error is required' });
    }

    const systemPrompt = `You are CodeBuddy AI — a debugging expert.\nDiagnose the error and propose concrete fixes and next steps.`;

    const response = await deepseekClient.chat(
      `Debug this ${language} error:\n\nError:\n${errorText}\n\nCode:\n${code || '(no code provided)'}\n`,
      [],
      {},
      { systemPrompt }
    );

    res.status(200).json({ advice: response });
  } catch (error) {
    res.status(500).json({ message: 'Debug assist failed', error: error.message });
  }
};

exports.autoFix = async (req, res) => {
  try {
    const { error: errorText, code, language = 'python' } = req.body;

    if (!errorText || !code) {
      return res.status(400).json({ message: 'error and code are required' });
    }

    const systemPrompt = `You are CodeBuddy AI — a senior engineer fixing code.
Return ONLY the corrected ${language} code.
No markdown, no explanations, no extra text.`;

    const response = await deepseekClient.chat(
      `Fix this ${language} error by editing the code:

Error:
${errorText}

Code:
${code}
`,
      [],
      {},
      { systemPrompt, temperature: 0.2 }
    );

    res.status(200).json({ fixedCode: response });
  } catch (error) {
    res.status(500).json({ message: 'Auto-fix failed', error: error.message });
  }
};

exports.codeAssist = async (req, res) => {
  try {
    const { prompt, code, language = 'python' } = req.body;

    if (!prompt) {
      return res.status(400).json({ message: 'prompt is required' });
    }

    const systemPrompt = `You are CodeBuddy AI — a coding assistant.
Generate ${language} code that matches the user request.
Return ONLY code (no markdown, no explanations).`;

    const response = await deepseekClient.chat(
      `Write ${language} code for this request:

${prompt}

Existing code (if any):
${code || '(none)'}
`,
      [],
      {},
      { systemPrompt, temperature: 0.4 }
    );

    res.status(200).json({ code: response });
  } catch (error) {
    res.status(500).json({ message: 'Code assist failed', error: error.message });
  }
};

exports.command = async (req, res) => {
  try {
    const { projectId, prompt } = req.body;

    if (!projectId || !prompt) {
      return res.status(400).json({ message: 'projectId and prompt are required' });
    }

    const { project, files } = await buildFileIndex(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const systemPrompt = `You are CodeBuddy AI — an assistant that converts user requests into executable actions.
Return ONLY valid JSON in the following schema:
{
  "message": "short summary",
  "actions": [
    {
      "type": "create_file|create_folder|delete_file|rename_file|open_file|run_code|install_package|replace_editor",
      "name": "file_or_folder_name",
      "target": "file_or_folder_name_or_id",
      "fileId": "optional file id",
      "newName": "for rename",
      "content": "for create_file or replace_editor",
      "parentFolderId": "optional",
      "packageName": "for install_package",
      "requiresConfirmation": true|false
    }
  ]
}

Rules:
- Use ONLY the action types listed.
- Prefer fileId when provided in file list.
- For destructive actions (delete_file), set requiresConfirmation=true.
- Do not include markdown or explanations, only JSON.`;

    const fileList = files.map((f) => ({
      id: f.id,
      name: f.name,
      type: f.type,
      parentFolderId: f.parentFolderId,
    }));

    const response = await deepseekClient.chat(
      `User request:\n${prompt}\n\nAvailable files:\n${JSON.stringify(fileList, null, 2)}`,
      [],
      { projectName: project.name, language: project.language },
      { systemPrompt, temperature: 0.2 }
    );

    const parseJson = (text) => {
      const trimmed = text.trim();
      const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
      const candidate = fenced ? fenced[1] : trimmed;
      const jsonMatch = candidate.match(/\{[\s\S]*\}/);
      const jsonText = jsonMatch ? jsonMatch[0] : candidate;
      return JSON.parse(jsonText);
    };

    let payload;
    try {
      payload = parseJson(response);
    } catch (err) {
      return res.status(500).json({ message: 'AI returned invalid JSON', error: err.message, raw: response });
    }

    const allowed = new Set([
      'create_file',
      'create_folder',
      'delete_file',
      'rename_file',
      'open_file',
      'run_code',
      'install_package',
      'replace_editor',
    ]);

    const actions = Array.isArray(payload.actions)
      ? payload.actions.filter((a) => allowed.has(a.type)).map((a) => ({
          ...a,
          requiresConfirmation: a.requiresConfirmation ?? a.type === 'delete_file',
        }))
      : [];

    res.status(200).json({
      message: payload.message || 'AI command plan generated',
      actions,
    });
  } catch (error) {
    res.status(500).json({ message: 'AI command failed', error: error.message });
  }
};
