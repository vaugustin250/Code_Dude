const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

/**
 * Enhanced Code Executor with Docker Support
 * Provides VS Code-like environment online with all libraries
 */

const TEMP_DIR = path.join(os.tmpdir(), 'codebuddy-exec');

if (!fs.existsSync(TEMP_DIR)) {
  fs.mkdirSync(TEMP_DIR, { recursive: true });
}

/**
 * Docker Images with Full Development Environments
 * These containers have ALL standard libraries pre-installed
 */
const DOCKER_IMAGES = {
  python: {
    image: 'python:3.11-slim',
    command: 'python',
    setup: `apt-get update && apt-get install -y pip && \
            pip install --upgrade pip && \
            pip install numpy pandas matplotlib scipy scikit-learn requests beautifulsoup4 django flask pytorch-cpu opencv-python pillow jupyter ipython`
  },
  javascript: {
    image: 'node:20-slim',
    command: 'node',
    setup: `npm install -g npm && \
            npm install -g express axios lodash moment typescript`
  },
  java: {
    image: 'openjdk:21-slim',
    command: 'java',
    compile: true,
    setup: `apt-get update && apt-get install -y maven gradle`
  },
  cpp: {
    image: 'gcc:13-slim',
    command: 'g++',
    compile: true,
    setup: `apt-get update && apt-get install -y build-essential cmake valgrind gdb`
  },
  csharp: {
    image: 'mcr.microsoft.com/dotnet/sdk:8.0-alpine',
    command: 'dotnet',
    setup: `dotnet nuget add source https://api.nuget.org/v3/index.json && \
            dotnet add package Newtonsoft.Json`
  },
  go: {
    image: 'golang:1.21-alpine',
    command: 'go',
    setup: `apk add --no-cache git make && \
            go mod init example.com/app`
  },
  rust: {
    image: 'rust:latest-slim',
    command: 'rustc',
    setup: `cargo update && \
            cargo search serde`
  },
  php: {
    image: 'php:8.3-cli-alpine',
    command: 'php',
    setup: `apt-get update && apt-get install -y composer && \
            composer require laravel/framework`
  },
  ruby: {
    image: 'ruby:3.3-slim',
    command: 'ruby',
    setup: `gem update && \
            gem install rails bundler pry`
  },
  bash: {
    image: 'ubuntu:23.10',
    command: '/bin/bash',
    setup: `apt-get update && apt-get install -y curl wget git jq`
  },
  sql: {
    image: 'sqlite:latest',
    command: 'sqlite3',
    setup: ''
  }
};

/**
 * Check if Docker is available
 */
const isDockerAvailable = () => {
  try {
    execSync('docker --version', { stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
};

/**
 * Execute code using Docker (Full environment)
 * @param {string} language - Programming language
 * @param {string} code - Source code to execute
 * @returns {Object} Execution result
 */
const executeWithDocker = (language, code) => {
  if (!isDockerAvailable()) {
    return { success: false, output: '❌ Docker not available', fallbackAllowed: true };
  }

  const config = DOCKER_IMAGES[language];
  if (!config) {
    return { success: false, output: `❌ Language ${language} not supported in Docker`, fallbackAllowed: true };
  }

  try {
    const fileName = `code.${getExtension(language)}`;
    const codeFile = path.join(TEMP_DIR, fileName);
    
    // Write code to file
    fs.writeFileSync(codeFile, code);
    console.log(`📝 Code file written to: ${codeFile}`);

    let dockerCmd;
    
    if (language === 'python') {
      // Simple approach: just install packages inline
      const packages = 'numpy pandas matplotlib scipy scikit-learn requests beautifulsoup4 django flask pillow speech-recognition';
      dockerCmd = `docker run --rm -v "${TEMP_DIR}:/app" -w /app --memory="512m" --cpus="1.0" python:3.11 sh -c "pip install -q ${packages} 2>&1 | grep -v 'already satisfied' || true && python /app/${fileName}"`;
    } else {
      // For other languages, simple execution
      dockerCmd = `docker run --rm -v "${TEMP_DIR}:/app" -w /app --memory="512m" --cpus="1.0" ${config.image} ${config.command} /app/${fileName}`;
    }

    console.log(`🐳 Docker command starting for: ${language}`);
    
    const output = execSync(dockerCmd, {
      encoding: 'utf-8',
      timeout: 120000, // 2 minutes
      maxBuffer: 10 * 1024 * 1024,
      shell: true,
      stdio: ['pipe', 'pipe', 'pipe']
    });

    console.log(`✅ Docker execution successful`);
    
    // Cleanup
    try {
      if (fs.existsSync(codeFile)) fs.unlinkSync(codeFile);
    } catch (e) {}
    
    return {
      success: true,
      output: output.trim() || '✅ Code executed successfully in Docker',
      engine: 'docker'
    };
  } catch (error) {
    console.error(`❌ Docker execution error:`);
    console.error(`   Command error: ${error.message.substring(0, 300)}`);
    if (error.stderr) {
      console.error(`   Stderr: ${error.stderr.toString().substring(0, 300)}`);
    }
    if (error.stdout) {
      console.error(`   Stdout: ${error.stdout.toString().substring(0, 300)}`);
    }
    
    // Cleanup
    const codeFile = path.join(TEMP_DIR, `code.${getExtension(language)}`);
    try {
      if (fs.existsSync(codeFile)) fs.unlinkSync(codeFile);
    } catch (e) {}
    
    return {
      success: false,
      output: `Docker failed: ${error.message.substring(0, 200)}`,
      fallbackAllowed: true,
      engine: 'docker'
    };
  }
};

/**
 * Execute code locally (Fallback for installed tools)
 */
const executeLocal = (language, code) => {
  const fileName = `code.${getExtension(language)}`;
  const codeFile = path.join(TEMP_DIR, fileName);

  try {
    fs.writeFileSync(codeFile, code);

    const config = getLanguageConfig(language);
    if (!config) {
      return { success: false, output: `Language ${language} not available`, fallbackAllowed: true };
    }

    let command;
    if (language === 'python') {
      const pythonCmd = config.getPython ? config.getPython() : 'python';
      command = `${pythonCmd} "${codeFile}"`;
    } else if (config.compile) {
      const outputFile = codeFile.replace(getExtension(language), 'exe');
      command = `${config.command} "${codeFile}" -o "${outputFile}" && "${outputFile}"`;
    } else {
      command = `${config.command} "${codeFile}"`;
    }

    console.log(`⚙️ Executing locally: ${language}`);
    const output = execSync(command, {
      encoding: 'utf-8',
      timeout: 10000,
      maxBuffer: 10 * 1024 * 1024,
    });

    fs.unlinkSync(codeFile);
    return {
      success: true,
      output: output.trim() || '✅ Executed successfully',
      engine: 'local'
    };
  } catch (error) {
    console.error(`⚙️ Local execution failed: ${error.message}`);
    return {
      success: false,
      output: error.message.substring(0, 500),
      fallbackAllowed: true,
      engine: 'local'
    };
  }
};

/**
 * Get file extension for language
 */
const getExtension = (language) => {
  const extensions = {
    python: 'py',
    javascript: 'js',
    java: 'java',
    cpp: 'cpp',
    csharp: 'cs',
    go: 'go',
    rust: 'rs',
    php: 'php',
    ruby: 'rb',
    bash: 'sh',
    sql: 'sql',
    html: 'html',
    css: 'css',
    json: 'json'
  };
  return extensions[language] || 'txt';
};

/**
 * Get language configuration for local execution
 */
const getLanguageConfig = (language) => {
  const configs = {
    javascript: { command: 'node' },
    python: {
      command: 'python',
      getPython: () => {
        try {
          execSync('python --version', { stdio: 'pipe' });
          return 'python';
        } catch {
          return 'python3';
        }
      }
    },
    java: { command: 'java', compile: true },
    cpp: { command: 'g++', compile: true },
    csharp: { command: 'csc', compile: true },
    go: { command: 'go' },
    rust: { command: 'rustc', compile: true },
    php: { command: 'php' },
    ruby: { command: 'ruby' },
    bash: { command: '/bin/bash' },
    sql: { command: 'sqlite3' }
  };
  return configs[language];
};

/**
 * Main executor - Tries Docker first (full environment), then local
 */
const execute = (language, code) => {
  console.log(`\n🚀 Executing code: ${language}`);

  // Try Docker first (preferred - full environment)
  if (isDockerAvailable()) {
    console.log(`🐳 Docker available - using containerized environment`);
    const dockerResult = executeWithDocker(language, code);
    if (dockerResult.success) {
      return dockerResult;
    }
    if (!dockerResult.fallbackAllowed) {
      return dockerResult;
    }
    console.log(`🔄 Docker failed, trying local execution...`);
  } else {
    console.log(`⚠️ Docker not available - using local execution`);
  }

  // Fallback to local execution
  const localResult = executeLocal(language, code);
  if (localResult.success) {
    return localResult;
  }

  // Both failed
  return {
    success: false,
    output: `❌ Execution failed on both Docker and local.\n\nLocal error: ${localResult.output}`,
    engine: 'failed'
  };
};

/**
 * Get available languages
 */
const getAvailableLanguages = () => {
  const dockerLangs = isDockerAvailable() ? Object.keys(DOCKER_IMAGES) : [];
  const localLangs = [
    'javascript', 'python', 'java', 'cpp', 'csharp', 'go', 'rust', 'php', 'ruby', 'bash', 'sql'
  ].filter(lang => {
    try {
      const config = getLanguageConfig(lang);
      if (config && config.command) {
        execSync(`${config.command} --version`, { stdio: 'pipe' });
        return true;
      }
      return false;
    } catch {
      return false;
    }
  });

  return [...new Set([...dockerLangs, ...localLangs])];
};

/**
 * Get environment info
 */
const getEnvironmentInfo = () => {
  return {
    docker: isDockerAvailable(),
    docker_version: isDockerAvailable() ? 
      execSync('docker --version', { encoding: 'utf-8' }).trim() : 'Not installed',
    node: process.version,
    platform: process.platform,
    arch: process.arch,
    available_languages: getAvailableLanguages(),
    docker_images: Object.keys(DOCKER_IMAGES),
    supported_languages: Object.keys(DOCKER_IMAGES)
  };
};

module.exports = {
  execute,
  executeWithDocker,
  executeLocal,
  getAvailableLanguages,
  getEnvironmentInfo,
  DOCKER_IMAGES,
  isDockerAvailable
};
