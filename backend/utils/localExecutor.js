const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

/**
 * Local Code Executor - Runs code on the server machine
 * Supports any language installed on the system
 */

const TEMP_DIR = path.join(os.tmpdir(), 'codebuddy-exec');

// Try to find the Python venv first (uses packages from venv)
const VENV_PYTHON_WIN = 'D:\\Code dude\\.venv\\Scripts\\python.exe';
const VENV_PYTHON_NIX = '/path/to/venv/bin/python';

// Ensure temp directory exists
if (!fs.existsSync(TEMP_DIR)) {
  fs.mkdirSync(TEMP_DIR, { recursive: true });
}

/**
 * Get executable command and file extension for each language
 */
const getLanguageConfig = (language) => {
  const configs = {
    javascript: {
      command: 'node',
      extension: 'js',
      check: () => {
        try {
          execSync('node --version', { stdio: 'pipe' });
          return true;
        } catch {
          return false;
        }
      },
    },
    python: {
      command: 'python',
      extension: 'py',
      check: () => {
        try {
          // Try venv first
          if (fs.existsSync(VENV_PYTHON_WIN)) {
            execSync(`"${VENV_PYTHON_WIN}" --version`, { stdio: 'pipe' });
            return true;
          }
          // Fallback to system python
          execSync('python --version', { stdio: 'pipe' });
          return true;
        } catch {
          try {
            execSync('python3 --version', { stdio: 'pipe' });
            return true;
          } catch {
            return false;
          }
        }
      },
      getPython: () => {
        // Prefer venv
        if (fs.existsSync(VENV_PYTHON_WIN)) {
          return `"${VENV_PYTHON_WIN}"`;
        }
        return 'python';
      },
      altCommand: 'python3',
    },
    java: {
      command: 'java',
      extension: 'java',
      compile: true,
      check: () => {
        try {
          execSync('java -version', { stdio: 'pipe' });
          return true;
        } catch {
          return false;
        }
      },
    },
    cpp: {
      command: 'g++',
      extension: 'cpp',
      compile: true,
      check: () => {
        try {
          execSync('g++ --version', { stdio: 'pipe' });
          return true;
        } catch {
          return false;
        }
      },
    },
    php: {
      command: 'php',
      extension: 'php',
      check: () => {
        try {
          execSync('php -v', { stdio: 'pipe' });
          return true;
        } catch {
          return false;
        }
      },
    },
    ruby: {
      command: 'ruby',
      extension: 'rb',
      check: () => {
        try {
          execSync('ruby --version', { stdio: 'pipe' });
          return true;
        } catch {
          return false;
        }
      },
    },
    go: {
      command: 'go',
      extension: 'go',
      check: () => {
        try {
          execSync('go version', { stdio: 'pipe' });
          return true;
        } catch {
          return false;
        }
      },
    },
    rust: {
      command: 'rustc',
      extension: 'rs',
      compile: true,
      check: () => {
        try {
          execSync('rustc --version', { stdio: 'pipe' });
          return true;
        } catch {
          return false;
        }
      },
    },
    bash: {
      command: 'bash',
      extension: 'sh',
      check: () => true, // Usually always available on Unix
    },
    sql: {
      command: 'sqlite3',
      extension: 'sql',
      check: () => {
        try {
          execSync('sqlite3 --version', { stdio: 'pipe' });
          return true;
        } catch {
          return false;
        }
      },
    },
  };

  return configs[language] || null;
};

/**
 * Check if a language is available on the system
 */
const isLanguageAvailable = (language) => {
  try {
    const config = getLanguageConfig(language);
    if (!config || !config.check) {
      return false;
    }
    return config.check();
  } catch (error) {
    return false;
  }
};

/**
 * Execute code locally
 */
const executeLocal = async (code, language) => {
  try {
    const config = getLanguageConfig(language);

    if (!config) {
      return {
        success: false,
        output: `❌ Language ${language} not configured for local execution`,
      };
    }

    // Check if language is available
    if (!isLanguageAvailable(language)) {
      return {
        success: false,
        output: `❌ ${language} is not installed on the system. Please install it or use Judge0/Piston.`,
      };
    }

    console.log(`🖥️ Executing locally: language=${language}`);

    // Create temporary file
    const fileName = `code_${Date.now()}.${config.extension}`;
    const filePath = path.join(TEMP_DIR, fileName);

    // Write code to file
    fs.writeFileSync(filePath, code, 'utf-8');

    let command = '';
    let outputFile = null;

    try {
      // Execute based on language
      if (language === 'javascript') {
        command = `${config.command} "${filePath}"`;
        const output = execSync(command, {
          timeout: 10000,
          encoding: 'utf-8',
          maxBuffer: 10 * 1024 * 1024,
        });
        return { success: true, output: output.trim() || '✅ Code executed successfully' };
      }

      if (language === 'python') {
        const config = getLanguageConfig('python');
        const pythonCmd = config.getPython ? config.getPython() : 'python';
        command = `${pythonCmd} "${filePath}"`;
        try {
          const output = execSync(command, {
            timeout: 10000,
            encoding: 'utf-8',
            maxBuffer: 10 * 1024 * 1024,
          });
          return { success: true, output: output.trim() || '✅ Code executed successfully' };
        } catch (error) {
          const errorMsg = error.stderr?.toString() || error.message || '';
          
          // Check if it's a missing module error
          if (errorMsg.includes('ModuleNotFoundError') || errorMsg.includes('No module named')) {
            const moduleMatch = errorMsg.match(/No module named ['"]([^'"]+)['"]/);
            const moduleName = moduleMatch ? moduleMatch[1] : 'unknown';
            
            // Return a special error that indicates we should try Judge0/Piston
            return {
              success: false,
              fallbackAllowed: true,
              output: `⚠️ Missing Python module: '${moduleName}'\n\nTo fix this:\n1. Install it locally: pip install ${moduleName}\n2. Or use Judge0/Piston for cloud execution with pre-installed packages\n\nError: ${errorMsg.substring(0, 200)}`,
            };
          }
          
          return { success: false, output: `❌ Python Error:\n${errorMsg}` };
        }
      }

      if (language === 'php') {
        command = `${config.command} "${filePath}"`;
        const output = execSync(command, {
          timeout: 10000,
          encoding: 'utf-8',
          maxBuffer: 10 * 1024 * 1024,
        });
        return { success: true, output: output.trim() || '✅ Code executed successfully' };
      }

      if (language === 'ruby') {
        command = `${config.command} "${filePath}"`;
        const output = execSync(command, {
          timeout: 10000,
          encoding: 'utf-8',
          maxBuffer: 10 * 1024 * 1024,
        });
        return { success: true, output: output.trim() || '✅ Code executed successfully' };
      }

      if (language === 'bash') {
        command = `bash "${filePath}"`;
        const output = execSync(command, {
          timeout: 10000,
          encoding: 'utf-8',
          maxBuffer: 10 * 1024 * 1024,
        });
        return { success: true, output: output.trim() || '✅ Code executed successfully' };
      }

      if (language === 'cpp') {
        const exePath = path.join(TEMP_DIR, `program_${Date.now()}`);
        execSync(`g++ "${filePath}" -o "${exePath}"`, {
          timeout: 10000,
          encoding: 'utf-8',
        });
        const output = execSync(`"${exePath}"`, {
          timeout: 10000,
          encoding: 'utf-8',
          maxBuffer: 10 * 1024 * 1024,
        });
        // Clean up executable
        try {
          fs.unlinkSync(exePath);
        } catch (e) {}
        return { success: true, output: output.trim() || '✅ Code executed successfully' };
      }

      if (language === 'java') {
        // Extract class name from code
        const classNameMatch = code.match(/public\s+class\s+(\w+)/);
        if (!classNameMatch) {
          return { success: false, output: '❌ Java code must contain a public class' };
        }

        const className = classNameMatch[1];
        const javaFile = path.join(TEMP_DIR, `${className}.java`);
        fs.writeFileSync(javaFile, code, 'utf-8');

        execSync(`javac "${javaFile}"`, {
          timeout: 10000,
          encoding: 'utf-8',
        });

        const output = execSync(`java -cp "${TEMP_DIR}" ${className}`, {
          timeout: 10000,
          encoding: 'utf-8',
          maxBuffer: 10 * 1024 * 1024,
        });

        // Clean up
        try {
          fs.unlinkSync(javaFile);
          fs.unlinkSync(path.join(TEMP_DIR, `${className}.class`));
        } catch (e) {}

        return { success: true, output: output.trim() || '✅ Code executed successfully' };
      }

      if (language === 'go') {
        const exePath = path.join(TEMP_DIR, `program_${Date.now()}`);
        execSync(`go run "${filePath}"`, {
          timeout: 10000,
          encoding: 'utf-8',
          cwd: TEMP_DIR,
        });
        return { success: true, output: '✅ Code executed successfully' };
      }

      if (language === 'rust') {
        const exePath = path.join(TEMP_DIR, `program_${Date.now()}`);
        execSync(`rustc "${filePath}" -o "${exePath}"`, {
          timeout: 10000,
          encoding: 'utf-8',
        });
        const output = execSync(`"${exePath}"`, {
          timeout: 10000,
          encoding: 'utf-8',
          maxBuffer: 10 * 1024 * 1024,
        });
        // Clean up
        try {
          fs.unlinkSync(exePath);
        } catch (e) {}
        return { success: true, output: output.trim() || '✅ Code executed successfully' };
      }

      if (language === 'sql') {
        const dbFile = path.join(TEMP_DIR, `db_${Date.now()}.db`);
        const output = execSync(`sqlite3 "${dbFile}" < "${filePath}"`, {
          timeout: 10000,
          encoding: 'utf-8',
          maxBuffer: 10 * 1024 * 1024,
        });
        // Clean up
        try {
          fs.unlinkSync(dbFile);
        } catch (e) {}
        return { success: true, output: output.trim() || '✅ Code executed successfully' };
      }

      return {
        success: false,
        output: `❌ Local execution not yet implemented for ${language}`,
      };
    } catch (error) {
      // Handle execution errors
      const errorMessage = error.stderr?.toString() || error.message || String(error);
      return {
        success: false,
        output: `❌ Execution Error:\n${errorMessage}`,
      };
    } finally {
      // Clean up temporary file
      try {
        fs.unlinkSync(filePath);
      } catch (e) {
        // Ignore cleanup errors
      }
    }
  } catch (error) {
    console.error('🔴 Local execution error:', error);
    return {
      success: false,
      output: `❌ Error: ${error.message}`,
    };
  }
};

/**
 * Get list of available languages on this system
 */
const getAvailableLanguages = () => {
  const allLanguages = [
    'javascript',
    'python',
    'java',
    'cpp',
    'php',
    'ruby',
    'go',
    'rust',
    'bash',
    'sql',
  ];

  return allLanguages.filter((lang) => isLanguageAvailable(lang));
};

module.exports = {
  executeLocal,
  isLanguageAvailable,
  getAvailableLanguages,
  getLanguageConfig,
};
