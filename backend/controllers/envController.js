/**
 * Environment Variables Controller
 */

const EnvVariable = require('../models/EnvVariable');
const Project = require('../models/Project');

/**
 * Get environment variables for project
 */
exports.getEnvVariables = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { environment } = req.query;
    
    const query = { projectId };
    if (environment) query.environment = environment;
    
    const envVars = await EnvVariable.findOne(query);
    
    if (!envVars) {
      return res.json({
        projectId,
        environment: environment || 'development',
        variables: []
      });
    }
    
    // Don't return secret values to frontend
    const sanitized = {
      ...envVars.toObject(),
      variables: envVars.variables.map(v => ({
        key: v.key,
        isSecret: v.isSecret,
        value: v.isSecret ? '••••••••' : v.value,
        createdBy: v.createdBy,
        updatedBy: v.updatedBy
      }))
    };
    
    res.json(sanitized);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Add environment variable
 */
exports.addEnvVariable = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { environment, key, value, isSecret } = req.body;
    const userId = req.userId;
    
    // Verify project access
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    
    const hasAccess = project.userId.toString() === userId || 
                      project.members.some(m => m.userId.toString() === userId);
    if (!hasAccess) return res.status(403).json({ message: 'No access to project' });
    
    // Find or create env variables document
    let envVars = await EnvVariable.findOne({ projectId, environment });
    
    if (!envVars) {
      envVars = new EnvVariable({
        projectId,
        environment,
        variables: []
      });
    }
    
    // Check if key already exists
    const existing = envVars.variables.find(v => v.key === key);
    if (existing) {
      return res.status(400).json({ message: 'Variable key already exists' });
    }
    
    // Add new variable
    envVars.variables.push({
      key,
      value,
      isSecret: isSecret || false,
      createdBy: {
        userId,
        userName: req.userName || 'Unknown',
        createdAt: new Date()
      }
    });
    
    await envVars.save();
    
    res.status(201).json({
      message: 'Environment variable added',
      variable: {
        key,
        isSecret: isSecret || false,
        value: isSecret ? '••••••••' : value
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Update environment variable
 */
exports.updateEnvVariable = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { environment, key, value } = req.body;
    const userId = req.userId;
    
    const envVars = await EnvVariable.findOne({ projectId, environment });
    if (!envVars) return res.status(404).json({ message: 'Environment not found' });
    
    const variable = envVars.variables.find(v => v.key === key);
    if (!variable) return res.status(404).json({ message: 'Variable not found' });
    
    variable.value = value;
    variable.updatedBy = {
      userId,
      userName: req.userName || 'Unknown',
      updatedAt: new Date()
    };
    
    await envVars.save();
    
    res.json({
      message: 'Variable updated',
      variable: {
        key,
        isSecret: variable.isSecret,
        value: variable.isSecret ? '••••••••' : value
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Delete environment variable
 */
exports.deleteEnvVariable = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { environment, key } = req.body;
    
    const envVars = await EnvVariable.findOne({ projectId, environment });
    if (!envVars) return res.status(404).json({ message: 'Environment not found' });
    
    envVars.variables = envVars.variables.filter(v => v.key !== key);
    await envVars.save();
    
    res.json({ message: 'Variable deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Export as .env file
 */
exports.exportAsEnv = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { environment } = req.query;
    
    const envVars = await EnvVariable.findOne({ projectId, environment });
    if (!envVars) {
      return res.status(404).json({ message: 'Environment not found' });
    }
    
    const content = envVars.variables
      .map(v => `${v.key}=${v.value}`)
      .join('\n');
    
    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Content-Disposition', `attachment; filename=".env.${environment}"`);
    res.send(content);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Import from .env file
 */
exports.importEnvFile = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { environment, content } = req.body;
    const userId = req.userId;
    
    const lines = content.split('\n');
    const variables = [];
    
    lines.forEach(line => {
      line = line.trim();
      if (line && !line.startsWith('#')) {
        const [key, ...valueParts] = line.split('=');
        if (key) {
          variables.push({
            key: key.trim(),
            value: valueParts.join('=').trim(),
            isSecret: false,
            createdBy: {
              userId,
              userName: req.userName || 'Unknown',
              createdAt: new Date()
            }
          });
        }
      }
    });
    
    let envVars = await EnvVariable.findOne({ projectId, environment });
    
    if (!envVars) {
      envVars = new EnvVariable({
        projectId,
        environment,
        variables
      });
    } else {
      // Merge with existing
      variables.forEach(newVar => {
        const existing = envVars.variables.find(v => v.key === newVar.key);
        if (existing) {
          existing.value = newVar.value;
        } else {
          envVars.variables.push(newVar);
        }
      });
    }
    
    await envVars.save();
    
    res.json({
      message: `Imported ${variables.length} environment variables`,
      imported: variables.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = exports;
