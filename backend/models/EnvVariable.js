/**
 * Environment Variables Model - Manage project environment variables
 */

const mongoose = require('mongoose');
const crypto = require('crypto');

const envVariableSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  
  environment: {
    type: String,
    enum: ['development', 'staging', 'production', 'testing'],
    default: 'development'
  },
  
  variables: [{
    key: {
      type: String,
      required: true
    },
    
    value: {
      type: String,
      required: true
    },
    
    isSecret: {
      type: Boolean,
      default: false
    },
    
    // Encrypted value for secrets
    encryptedValue: {
      type: String
    },
    
    createdBy: {
      userId: mongoose.Schema.Types.ObjectId,
      userName: String,
      createdAt: Date
    },
    
    updatedBy: {
      userId: mongoose.Schema.Types.ObjectId,
      userName: String,
      updatedAt: Date
    }
  }],
  
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Encrypt secret values before saving
envVariableSchema.pre('save', function(next) {
  this.variables.forEach(variable => {
    if (variable.isSecret && variable.value && !variable.encryptedValue) {
      variable.encryptedValue = encryptValue(variable.value);
    }
  });
  next();
});

/**
 * Encrypt value
 */
function encryptValue(value) {
  const cipher = crypto.createCipher('aes-256-cbc', process.env.ENCRYPTION_KEY || 'default-key');
  let encrypted = cipher.update(value, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return encrypted;
}

/**
 * Decrypt value
 */
function decryptValue(encryptedValue) {
  try {
    const decipher = crypto.createDecipher('aes-256-cbc', process.env.ENCRYPTION_KEY || 'default-key');
    let decrypted = decipher.update(encryptedValue, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (e) {
    return encryptedValue;
  }
}

module.exports = mongoose.model('EnvVariable', envVariableSchema);
module.exports.encryptValue = encryptValue;
module.exports.decryptValue = decryptValue;
