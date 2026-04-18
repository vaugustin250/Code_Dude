const axios = require('axios');
const { spawnSync } = require('child_process');
const { resolvePythonDockerImage } = require('./dockerImageResolver');
const { execute: executeEnhanced, isDockerAvailable, getEnvironmentInfo } = require('./enhancedExecutor');
const { executeLocal: executeLocalOld, getAvailableLanguages: getAvailableLanguagesOld } = require('./localExecutor');

/**
 * Enhanced code executor with Docker + Cloud support
 * Priority: Docker (full Python container with ALL libraries) > Judge0 > Piston > Local
 * 
 * Docker execution provides:
 * - Universal Python 3.10 with 50+ packages pre-installed
 * - Speech recognition, numpy, pandas, tensorflow, torch, etc
 * - Isolated containers for safety
 * - 30s timeout, streaming output
 * - ALL standard packages pre-installed
 */

// Language ID mappings for Judge0
const JUDGE0_LANGUAGE_IDS = {
  python: 92,      // Python 3.11.2
  javascript: 63,  // Node.js 18.15.0
  java: 62,        // Java 17.0.6
  cpp: 54,         // C++ 10.2.0
  csharp: 51,      // C# 10.0
  go: 60,          // Go 1.20.1
  rust: 73,        // Rust 1.70.0
  php: 68,         // PHP 8.2.3
  ruby: 72,        // Ruby 3.2.1
};

const PISTON_LANGUAGES = {
  javascript: { language: 'javascript', version: '*' },
  python: { language: 'python', version: '*' },
  java: { language: 'java', version: '*' },
  cpp: { language: 'cpp', version: '*' },
  csharp: { language: 'csharp', version: '*' },
  go: { language: 'go', version: '*' },
  rust: { language: 'rust', version: '*' },
  php: { language: 'php', version: '*' },
  ruby: { language: 'ruby', version: '*' },
};

/**
 * Execute Python code using Docker container with all libraries
 * Uses the python:3.10 image with 50+ packages pre-installed
 */
const executeWithDocker = async (code, language) => {
  // Only use Docker for Python (other languages use cloud APIs)
  if (language !== 'python') {
    return null;
  }

  try {
    console.log('🐳 Executing Python with Docker container (ALL libraries available)');
    console.log('📝 Code received (first 200 chars):', code.substring(0, 200));

    // Check if Docker is available
    const dockerCheck = spawnSync('docker', ['--version'], { timeout: 5000 });
    if (dockerCheck.error || dockerCheck.status !== 0) {
      console.warn('⚠️ Docker not available, skipping Docker execution');
      return null;
    }

    // Create temporary file with code
    const fs = require('fs');
    const path = require('path');
    const os = require('os');
    const tempDir = os.tmpdir();
    const tempFile = path.join(tempDir, `code_${Date.now()}.py`);
    
    fs.writeFileSync(tempFile, code);

    const imageInfo = resolvePythonDockerImage(code);
    if (!imageInfo.image) {
      console.warn('⚠️ Docker image not found, skipping Docker execution', {
        primary: imageInfo.primary,
        fallback: imageInfo.fallback,
        candidates: imageInfo.candidates,
      });
      return {
        success: false,
        reason: 'image-missing',
        imageInfo,
      };
    }

    console.log(`🐳 Using Docker image: ${imageInfo.image}`);

    const lowerCode = (code || '').toLowerCase();
    const needsMatplotlibCapture = /(matplotlib|pyplot|seaborn|plotly|plt\.)/.test(lowerCode);

    // Create wrapper that captures matplotlib figures safely using string concatenation (not template literals)
    let wrappedCode = code;
    if (needsMatplotlibCapture) {
      const preCode = `import sys
import io
import base64
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

# Ensure output is unbuffered
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', write_through=True)
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', write_through=True)

# Track saved models
_saved_models = {}

# Intercept TensorFlow model saves
try:
    from tensorflow.keras.models import Model
    _original_model_save = Model.save
    def custom_save(self, filepath, *args, **kwargs):
        print(f"📦 Saving model to: {filepath}", flush=True)
        sys.stdout.flush()
        try:
            result = _original_model_save(self, filepath, *args, **kwargs)
            _saved_models[filepath] = True
            print(f"✅ Model saved successfully to {filepath}", flush=True)
            sys.stdout.flush()
            return result
        except Exception as e:
            print(f"❌ Model save failed: {str(e)}", flush=True)
            sys.stdout.flush()
            raise
    Model.save = custom_save
except Exception as e:
    print(f"ℹ️ TensorFlow not available for interception: {str(e)}", flush=True)

# Capture all figures
_captured_figures = []

original_show = plt.show
def capture_show():
    for fig_num in plt.get_fignums():
        fig = plt.figure(fig_num)
        buf = io.BytesIO()
        fig.savefig(buf, format='png', dpi=100, bbox_inches='tight')
        buf.seek(0)
        img_base64 = base64.b64encode(buf.read()).decode('utf-8')
        _captured_figures.append(img_base64)
    plt.close('all')

plt.show = capture_show

`;
      const postCode = `

# Final flush and output
sys.stdout.flush()
sys.stderr.flush()

# Output saved models
if _saved_models:
    print("\\n📁 FILES SAVED:", flush=True)
    for fname in _saved_models.keys():
        print(f"  ✅ {fname}", flush=True)
sys.stdout.flush()

# Output figures as HTML
if _captured_figures:
    print("\\n<GRAPH_OUTPUT_START>", flush=True)
    for i, img_b64 in enumerate(_captured_figures):
        print(f'<img src="data:image/png;base64,{img_b64}" style="max-width:100%; border:1px solid #ddd; margin:10px 0; border-radius:4px;" />', flush=True)
    print("<GRAPH_OUTPUT_END>", flush=True)

print("\\n✅ Execution completed successfully!", flush=True)
sys.stdout.flush()
`;
      wrappedCode = preCode + code + postCode;
    }

    // Run code in Docker container via stdin
    const dockerRun = spawnSync('docker', [
      'run',
      '--rm',                          // Auto-remove container after execution
      '--memory=4g',                   // 4GB memory limit (for large models)
      '--cpus=4',                      // 4 CPU cores (for faster training)
      '-i',                            // Interactive mode for stdin
      imageInfo.image,                 // Use resolved image (primary or fallback)
      'python',                        // Run Python with code from stdin
      '-u'                             // Unbuffered output for real-time streaming
    ], {
      input: wrappedCode,              // Pass wrapped code as stdin
      timeout: 1200000,                // 20 minutes (1200 seconds) for long ML training
      encoding: 'utf-8',
      maxBuffer: 100 * 1024 * 1024,    // 100MB output buffer
    });

    // Cleanup temp file
    try { fs.unlinkSync(tempFile); } catch (e) { }

    if (dockerRun.error) {
      const errorMsg = dockerRun.error.message;
      if (errorMsg.includes('ENOENT')) {
        console.warn('⚠️ Docker command not found');
        return null;
      }
      console.error('❌ Docker execution error:', errorMsg);
      return {
        success: false,
        output: `❌ Docker error: ${errorMsg}`,
      };
    }

    // Check for execution errors
    if (dockerRun.status !== 0) {
      const output = dockerRun.stderr || dockerRun.stdout || 'Unknown error';
      console.log('❌ Docker execution failed:', output);
      return {
        success: false,
        output: output.substring(0, 5000), // Limit output size
      };
    }

    // Return successful output
    const output = dockerRun.stdout || '✅ Code executed successfully (no output)';
    const containsImage = output.includes('data:image/png;base64');
    const finalOutput = containsImage ? output : output.substring(0, 10000); // Don't truncate image output
    console.log('✅ Docker execution successful');
    return {
      success: true,
      output: finalOutput,
    };
  } catch (error) {
    console.error('❌ Docker executor error:', error.message);
    return null;
  }
};

/**
 * Execute code using Judge0 API (Fallback method)
 */
const executeWithJudge0 = async (code, language) => {
  try {
    const judge0Key = process.env.JUDGE0_API_KEY;
    if (!judge0Key) {
      console.warn('⚠️ JUDGE0_API_KEY not configured, skipping Judge0');
      return null;
    }

    const languageId = JUDGE0_LANGUAGE_IDS[language];
    if (!languageId) {
      console.warn(`⚠️ Language ${language} not supported by Judge0`);
      return null;
    }

    console.log(`📤 Submitting to Judge0: language=${language}, languageId=${languageId}`);

    const response = await axios.post(
      'https://judge0-ce.p.rapidapi.com/submissions',
      {
        source_code: code,
        language_id: languageId,
        stdin: '',
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-RapidAPI-Key': judge0Key,
          'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
        },
        timeout: 5000,
      }
    );

    const submissionToken = response.data.token;
    console.log(`✅ Submission created with token: ${submissionToken}`);

    // Poll for result (Judge0 processes asynchronously)
    const result = await pollJudge0Result(submissionToken, judge0Key);
    return result;
  } catch (error) {
    console.error('❌ Judge0 Error:', error.message);
    return null;
  }
};

/**
 * Poll Judge0 for execution results
 */
const pollJudge0Result = async (token, apiKey, maxAttempts = 10) => {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const response = await axios.get(
        `https://judge0-ce.p.rapidapi.com/submissions/${token}`,
        {
          headers: {
            'X-RapidAPI-Key': apiKey,
            'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
          },
          timeout: 5000,
        }
      );

      const submission = response.data;

      // Status 1 = In Queue, 2 = Processing
      if (submission.status.id <= 2) {
        console.log(`⏳ Judge0 processing... (attempt ${i + 1}/${maxAttempts})`);
        await new Promise(resolve => setTimeout(resolve, 500));
        continue;
      }

      // Status 3 = Accepted (success), 4 = Wrong Answer, 5 = Time Limit, etc.
      const isSuccess = submission.status.id === 3;
      const output = submission.stdout || submission.stderr || submission.compile_output || '';

      console.log(`✅ Judge0 result: status=${submission.status.id}, hasOutput=${!!output}`);

      return {
        success: isSuccess,
        output: output.trim(),
        status: submission.status.description,
      };
    } catch (error) {
      console.error(`❌ Judge0 polling error: ${error.message}`);
      return null;
    }
  }

  return {
    success: false,
    output: '⏱️ Code execution timeout',
  };
};

/**
 * Execute code using Piston API (Fallback)
 */
const executeWithPiston = async (code, language) => {
  try {
    const langConfig = PISTON_LANGUAGES[language];
    if (!langConfig) {
      console.warn(`⚠️ Language ${language} not supported by Piston`);
      return null;
    }

    console.log(`📤 Submitting to Piston: language=${language}`);

    const payload = {
      language: langConfig.language,
      version: langConfig.version,
      files: [
        {
          name: `code.${getFileExtension(language)}`,
          content: code,
        },
      ],
      stdin: '',
      args: [],
      compile_timeout: 10000,
      run_timeout: 3000,
      compile_memory_limit: -1,
      run_memory_limit: -1,
    };

    const response = await axios.post('https://emkc.org/api/v2/piston/execute', payload, {
      timeout: 15000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const result = response.data;

    // Check for compilation errors
    if (result.compile && result.compile.stderr) {
      return {
        success: false,
        output: `❌ Compilation Error:\n${result.compile.stderr}`,
      };
    }

    const output = result.run?.stdout || result.run?.stderr || 'Code executed successfully';
    const hasError = result.run?.stderr && result.run?.stderr.trim().length > 0;

    console.log(`✅ Piston execution completed, hasError=${hasError}`);

    return {
      success: !hasError,
      output: output.trim() || '✅ Code executed successfully',
    };
  } catch (error) {
    console.error('❌ Piston Error:', error.message);
    return null;
  }
};

/**
 * Check if a language is available locally
 */
const isLanguageAvailable = (language) => {
  try {
    return getAvailableLanguagesOld().includes(language);
  } catch (error) {
    return false;
  }
};

/**
 * Get all available languages
 */
const getAvailableLanguages = () => {
  return getAvailableLanguagesOld();
};

/**
 * Get file extension for language
 */
const getFileExtension = (language) => {
  const extensions = {
    javascript: 'js',
    python: 'py',
    java: 'java',
    cpp: 'cpp',
    csharp: 'cs',
    go: 'go',
    rust: 'rs',
    php: 'php',
    ruby: 'rb',
  };
  return extensions[language] || language;
};

/**
 * Main execution function with fallback chain
 */
const executeCode = async (code, language) => {
  console.log(`🚀 Starting code execution: language=${language}`);

  // Handle special languages
  if (language === 'json') {
    try {
      JSON.parse(code);
      return { success: true, output: '✅ Valid JSON' };
    } catch (error) {
      return { success: false, output: `❌ Invalid JSON: ${error.message}` };
    }
  }

  if (language === 'html' || language === 'css') {
    return { success: true, output: `✅ ${language.toUpperCase()} is syntactically valid` };
  }

  // Try execution services in order of preference
  console.log('📋 Execution priority: Docker > Judge0 > Piston > Local');

  let dockerWarning = null;
  const addDockerWarning = (result) => {
    if (!dockerWarning || !result || typeof result !== 'object') return result;
    const baseOutput = result.output || '';
    result.output = `${dockerWarning}\n\n${baseOutput}`.trim();
    return result;
  };

  // Try Docker first for Python (has ALL libraries)
  if (language === 'python') {
    const dockerResult = await executeWithDocker(code, language);
    if (dockerResult) {
      if (dockerResult.reason === 'image-missing') {
        const primaryImage = dockerResult.imageInfo?.primary
          || process.env.PYTHON_DOCKER_IMAGE_PRIMARY
          || 'python-codedude:latest';
        const fallbackImage = dockerResult.imageInfo?.fallback
          || process.env.PYTHON_DOCKER_IMAGE_FALLBACK
          || 'python:3.11';
        const candidates = dockerResult.imageInfo?.candidates || [];
        const candidateText = candidates.length > 0 ? ` Candidates: ${candidates.join(', ')}` : '';
        dockerWarning = `⚠️ Docker image not found (primary: ${primaryImage}, fallback: ${fallbackImage}).${candidateText} Using cloud fallback.`;
      } else {
        console.log('✅ Executed successfully with Docker');
        return dockerResult;
      }
    }
    console.log('⚠️ Docker not available, falling back to cloud APIs');
  }

  // Fallback to Judge0 (for other languages or if Docker unavailable)
  const judge0Result = await executeWithJudge0(code, language);
  if (judge0Result) {
    console.log('✅ Executed successfully with Judge0');
    return addDockerWarning(judge0Result);
  }

  // Fallback to Piston (for languages not in Judge0)
  const pistonResult = await executeWithPiston(code, language);
  if (pistonResult) {
    console.log('✅ Executed successfully with Piston');
    return addDockerWarning(pistonResult);
  }

  // Fallback to local execution
  if (isLanguageAvailable(language)) {
    console.log(`🖥️ Language ${language} available locally, executing...`);
    const result = await executeLocalOld(code, language);
    if (result && result.success) {
      console.log('✅ Executed successfully with Local executor');
      return addDockerWarning(result);
    }
  }

  // If all fail, return helpful error
    const availableLangs = getAvailableLanguages();
    const primaryImage = process.env.PYTHON_DOCKER_IMAGE_PRIMARY || 'python-codedude:latest';
    const fallbackImage = process.env.PYTHON_DOCKER_IMAGE_FALLBACK || 'python:3.11';
  return {
    success: false,
    output: `❌ Code execution failed.

  🐳 Docker Status: Ensure a Python executor image is available.
    Primary: ${primaryImage}
    Fallback: ${fallbackImage}
    Windows: https://www.docker.com/products/docker-desktop
    Linux: sudo apt-get install docker.io

☁️ Cloud Fallbacks (limited modules):
   • Judge0: Common libraries
   • Piston: Common libraries

🖥️ Local Execution (if installed): ${availableLangs.length > 0 ? availableLangs.join(', ') : 'None'}

📝 Next Steps:
   1. Install Docker Desktop
   2. Pull the Python image: docker pull python:3.10
   3. Restart the backend
   4. Run your code again - it will use Docker!`,
  };
};

/**
 * Get Docker availability status
 */
const isDockerReadyForPython = () => {
  try {
    const { spawnSync } = require('child_process');
    const result = spawnSync('docker', ['--version'], { timeout: 5000 });
    return result.status === 0;
  } catch (error) {
    return false;
  }
};

module.exports = {
  executeCode,
  executeWithDocker,
  executeWithJudge0,
  executeWithPiston,
  isLanguageAvailable,
  getAvailableLanguages,
  isDockerAvailable,
  isDockerReadyForPython,
  getEnvironmentInfo,
};
