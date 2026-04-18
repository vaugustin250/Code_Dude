const express = require('express');
const router = express.Router();
const compileController = require('../controllers/compileController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireProjectRole } = require('../middleware/projectAccess');
const { getAvailableLanguages } = require('../utils/codeExecutor');
const { execSync } = require('child_process');
const { resolvePythonDockerImage } = require('../utils/dockerImageResolver');
const activityController = require('../controllers/activityController');
const User = require('../models/User');
const fs = require('fs');
const path = require('path');
const os = require('os');

// Execute code
router.post('/execute', authMiddleware, requireProjectRole('viewer', { allowMissingProjectId: true }), compileController.executeCode);

// Get available languages
router.get('/languages', authMiddleware, compileController.getLanguages);

// Get languages available for local execution
router.get('/available-languages', authMiddleware, (req, res) => {
  try {
    const available = getAvailableLanguages();
    res.status(200).json({
      available,
      message: `${available.length} languages available for local execution`,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Install Python package using Docker
router.post('/install-package', authMiddleware, requireProjectRole('editor', { allowMissingProjectId: true }), async (req, res) => {
  try {
    const { packageName } = req.body;
    
    if (!packageName || typeof packageName !== 'string') {
      return res.status(400).json({ error: 'Invalid package name' });
    }

    // Sanitize package name (basic protection)
    if (!/^[a-zA-Z0-9\-_.]+$/.test(packageName)) {
      return res.status(400).json({ error: 'Invalid package name format' });
    }

    const heavyPackages = new Set([
      'tensorflow',
      'keras',
      'torch',
      'torchvision',
      'torchaudio',
      'xgboost',
      'lightgbm',
      'catboost'
    ]);

    if (heavyPackages.has(packageName.toLowerCase())) {
      return res.status(400).json({
        error: `Package "${packageName}" is too large for on-demand install.` ,
        help: 'Use the prebuilt python-codedude:latest image (TensorFlow/Keras already included) and restart the backend.',
        note: 'Installing heavy ML packages at runtime can crash Docker or the backend.'
      });
    }

    console.log(`📦 Installing package via Docker: ${packageName}`);
    
    try {
      // Check if Docker is available
      try {
        execSync('docker --version', { stdio: 'pipe' });
      } catch (e) {
        return res.status(400).json({ 
          error: 'Docker is not available. Please install Docker to use this feature.',
          help: 'Visit https://www.docker.com/products/docker-desktop'
        });
      }

      const imageInfo = resolvePythonDockerImage();
      if (!imageInfo.image) {
        return res.status(400).json({
          error: 'No Python Docker image found for package installation.',
          help: `Build ${imageInfo.primary} or pull ${imageInfo.fallback} to continue.`,
        });
      }

      // Use resolved image with pre-installed build tools if available
      const dockerCmd = `docker run --rm --network host ${imageInfo.image} sh -c "python -m pip install --upgrade pip && python -m pip install ${packageName}"`;
      
      console.log(`🐳 Running: docker run --rm ${imageInfo.image} pip install ${packageName}`);
      const output = execSync(dockerCmd, {
        encoding: 'utf-8',
        timeout: 600000, // 10 minutes for installation (XGBoost, TensorFlow, etc. need time)
        maxBuffer: 10 * 1024 * 1024,
      });

      console.log(`✅ Package installed: ${packageName}`);
      
      // Optional audit log
      if (req.body?.projectId) {
        try {
          const user = await User.findById(req.userId);
          const userName = user?.username || user?.email || 'Unknown';
          await activityController.logPackageInstalled(req.body.projectId, req.userId, userName, packageName);
        } catch (logError) {
          console.warn('⚠️ Could not log package install:', logError.message);
        }
      }

      res.status(200).json({
        success: true,
        message: `✅ Package '${packageName}' installed successfully!`,
        output: output.substring(0, 1000),
        executor: 'docker',
        note: 'Package is available in Docker container for code execution'
      });
    } catch (error) {
      console.error(`❌ Installation failed: ${error.message}`);
      const errorMsg = error.message.substring(0, 500);
      
      res.status(500).json({
        success: false,
        error: `Failed to install package: ${errorMsg}`,
        help: 'Make sure package name is correct (e.g., speech-recognition, numpy, pandas). Check https://pypi.org for exact names.',
        executor: 'docker'
      });
    }
  } catch (error) {
    console.error('Installation endpoint error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get installed packages
router.get('/installed-packages', authMiddleware, (req, res) => {
  try {
    const output = execSync('pip list --format=json', {
      encoding: 'utf-8',
      timeout: 10000,
    });

    const packages = JSON.parse(output);
    const mainPackages = packages.slice(0, 20); // First 20 packages

    res.status(200).json({
      total: packages.length,
      packages: mainPackages,
      message: `${packages.length} packages installed on system`,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to get installed packages',
      message: error.message,
    });
  }
});

module.exports = router;
