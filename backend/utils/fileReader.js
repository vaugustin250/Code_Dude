const fs = require('fs');
const path = require('path');

// Supported file types for reading
const READABLE_EXTENSIONS = {
  '.py': 'python',
  '.js': 'javascript',
  '.jsx': 'javascript',
  '.ts': 'typescript',
  '.tsx': 'typescript',
  '.java': 'java',
  '.cpp': 'cpp',
  '.c': 'c',
  '.rb': 'ruby',
  '.go': 'go',
  '.rs': 'rust',
  '.php': 'php',
  '.sql': 'sql',
  '.json': 'json',
  '.xml': 'xml',
  '.html': 'html',
  '.css': 'css',
  '.txt': 'text',
  '.md': 'markdown',
  '.yml': 'yaml',
  '.yaml': 'yaml',
  '.env': 'text',
  '.config': 'text',
  '.ini': 'ini',
  '.toml': 'toml',
  '.sh': 'bash',
  '.bash': 'bash',
  '.vue': 'vue',
};

const MAX_FILE_SIZE = 1024 * 1024; // 1MB max
const MAX_CONTENT_LENGTH = 50000; // Max chars to send to AI

const addLineNumbers = (content) =>
  content
    .split('\n')
    .map((line, index) => `${index + 1}: ${line}`)
    .join('\n');

const getLanguageFromFilename = (fileName) => {
  if (!fileName) return null;
  const ext = path.extname(fileName).toLowerCase();
  return READABLE_EXTENSIONS[ext] || null;
};

/**
 * Read file content from uploads folder
 * @param {string} fileName - Safe filename (should be in uploads folder)
 * @returns {Promise<{content: string, language: string, size: number} | null>}
 */
const readFileContent = async (fileName) => {
  try {
    if (!fileName) {
      console.log('❌ No filename provided');
      return null;
    }

    // Prevent directory traversal attacks
    if (fileName.includes('..')) {
      console.log('❌ Invalid filename (contains ..):',fileName);
      return null;
    }

    // Extract just the filename if it's a path
    const safeFileName = path.basename(fileName);
    const filePath = path.join(__dirname, '../uploads', safeFileName);
    
    console.log(`📖 Attempting to read: ${safeFileName}`);
    console.log(`   Full path: ${filePath}`);

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      console.log('❌ File not found at:', filePath);
      // List what files ARE in the uploads folder for debugging
      const uploadsDir = path.join(__dirname, '../uploads');
      if (fs.existsSync(uploadsDir)) {
        const files = fs.readdirSync(uploadsDir);
        console.log('📁 Available files in uploads:', files.slice(0, 5));
      }
      return null;
    }

    // Get file stats
    const stats = fs.statSync(filePath);
    if (stats.size > MAX_FILE_SIZE) {
      console.log(`⚠️ File too large (${stats.size} bytes):`, safeFileName);
      return null;
    }

    // Get file extension
    const ext = path.extname(safeFileName).toLowerCase();
    const language = READABLE_EXTENSIONS[ext];

    // Only read certain file types
    if (!language) {
      console.log('⚠️ Unsupported file type:', ext, 'for file:', safeFileName);
      return null;
    }

    // Read file content
    let content = fs.readFileSync(filePath, 'utf-8');

    // Truncate if too large
    if (content.length > MAX_CONTENT_LENGTH) {
      content = content.substring(0, MAX_CONTENT_LENGTH) + '\n\n... (file truncated due to length)';
    }

    console.log(`✅ Successfully read file: ${safeFileName} (${content.length} chars, ${language})`);

    return {
      content,
      language,
      size: stats.size,
      fileName: safeFileName,
    };
  } catch (error) {
    console.error('❌ Error reading file:', error.message);
    return null;
  }
};

/**
 * Read multiple file contents
 * @param {Array} files - Array of file objects from Project.files
 * @returns {Promise<Array>}
 */
const readProjectFiles = async (files, options = {}) => {
  const { includeLineNumbers = false } = options;
  if (!files || files.length === 0) {
    console.log('📁 No files to read');
    return [];
  }

  console.log(`📁 Attempting to read ${files.length} file(s)...`);
  const fileContents = [];

  for (const file of files) {
    // Try multiple ways to extract the filename
    let fileName = null;
    
    if (file.fileUrl) {
      // fileUrl format: /uploads/projectId_timestamp_filename.ext
      fileName = path.basename(file.fileUrl);
    } else if (file.fileName || file.name) {
      fileName = file.fileName || file.name;
    }

    // Prefer stored content when available
    if (file.content && typeof file.content === 'string') {
      let content = file.content;
      if (content.length > MAX_CONTENT_LENGTH) {
        content = content.substring(0, MAX_CONTENT_LENGTH) + '\n\n... (file truncated due to length)';
      }

      if (includeLineNumbers) {
        content = addLineNumbers(content);
      }

      const language = getLanguageFromFilename(fileName) || 'text';
      fileContents.push({
        content,
        language,
        size: content.length,
        fileName: fileName || 'unknown',
      });
      continue;
    }

    if (fileName) {
      console.log(`  Reading: ${file.fileName} (URL: ${file.fileUrl})`);
      const content = await readFileContent(fileName);
      if (content) {
        const finalContent = includeLineNumbers ? addLineNumbers(content.content) : content.content;
        fileContents.push({
          ...content,
          content: finalContent,
        });
      }
    }
  }

  console.log(`✅ Successfully read ${fileContents.length}/${files.length} file(s)`);
  return fileContents;
};

module.exports = {
  readFileContent,
  readProjectFiles,
};
