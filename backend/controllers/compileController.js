const { executeCode } = require('../utils/codeExecutor');
const User = require('../models/User');
const activityController = require('./activityController');

// Execute code using multiple services (Judge0 > Piston with fallback)
exports.executeCode = async (req, res) => {
  try {
    const { code, language, projectId } = req.body;
    const userId = req.userId;

    console.log(`🔧 Code execution request: language=${language}, codeLength=${code?.length}`);

    // Validate inputs
    if (!code || !language) {
      return res.status(400).json({ error: 'Code and language are required' });
    }

    // Execute code with our smart executor (tries Docker > Judge0 > Piston)
    const result = await executeCode(code, language);

    if (projectId) {
      try {
        const user = await User.findById(userId);
        const userName = user?.username || user?.email || 'Unknown';
        await activityController.logCodeExecuted(projectId, userId, userName, language);
      } catch (logError) {
        console.warn('⚠️ Could not log code execution:', logError.message);
      }
    }

    return res.status(200).json({
      success: result.success !== false,
      language,
      output: result.output,
    });

  } catch (error) {
    console.error('❌ Code execution error:', error.message);
    
    res.status(200).json({
      success: false,
      output: `❌ Error: ${error.message || 'Code execution failed'}`,
    });
  }
};

// Get available languages
exports.getLanguages = async (req, res) => {
  try {
    const languages = [
      // Web Languages
      { id: 1, name: 'JavaScript', extension: 'js', category: 'Web' },
      { id: 11, name: 'HTML', extension: 'html', category: 'Web' },
      { id: 12, name: 'CSS', extension: 'css', category: 'Web' },
      { id: 10, name: 'JSON', extension: 'json', category: 'Data' },
      { id: 8, name: 'PHP', extension: 'php', category: 'Web Backend' },
      
      // Python
      { id: 2, name: 'Python', extension: 'py', category: 'Dynamic' },
      
      // Compiled Languages
      { id: 3, name: 'Java', extension: 'java', category: 'Compiled' },
      { id: 4, name: 'C++', extension: 'cpp', category: 'Compiled' },
      { id: 5, name: 'C#', extension: 'cs', category: 'Compiled' },
      { id: 6, name: 'Go', extension: 'go', category: 'Compiled' },
      { id: 7, name: 'Rust', extension: 'rs', category: 'Compiled' },
      
      // Scripting Languages
      { id: 9, name: 'Ruby', extension: 'rb', category: 'Dynamic' },
      
      // Markup & Config
      { id: 13, name: 'XML', extension: 'xml', category: 'Markup' },
      { id: 14, name: 'YAML', extension: 'yaml', category: 'Config' },
      { id: 15, name: 'SQL', extension: 'sql', category: 'Database' },
      { id: 16, name: 'Shell', extension: 'sh', category: 'Shell' },
      { id: 17, name: 'Bash', extension: 'bash', category: 'Shell' },
    ];

    res.status(200).json({ languages });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
