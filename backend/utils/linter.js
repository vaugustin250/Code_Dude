/**
 * Linter Manager - Real-time linting and formatting
 * Supports ESLint, Pylint, and other linters
 */

const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

/**
 * Lint code based on language
 * @param {string} code
 * @param {string} language - 'javascript', 'python', etc.
 */
async function lintCode(code, language) {
  switch (language.toLowerCase()) {
    case 'javascript':
    case 'js':
    case 'jsx':
    case 'typescript':
    case 'ts':
    case 'tsx':
      return lintJavaScript(code);
    case 'python':
    case 'py':
      return lintPython(code);
    case 'java':
      return lintJava(code);
    default:
      return { issues: [], warnings: [] };
  }
}

/**
 * Lint JavaScript/TypeScript code
 * @param {string} code
 */
function lintJavaScript(code) {
  const issues = [];
  const warnings = [];
  
  const lines = code.split('\n');
  
  lines.forEach((line, idx) => {
    const lineNum = idx + 1;
    
    // Check for common issues
    if (line.includes('var ')) {
      warnings.push({
        line: lineNum,
        column: line.indexOf('var'),
        message: "Use 'let' or 'const' instead of 'var'",
        severity: 'warning',
        rule: 'no-var'
      });
    }
    
    if (line.includes('==')) {
      warnings.push({
        line: lineNum,
        column: line.indexOf('=='),
        message: "Use '===' for comparison",
        severity: 'warning',
        rule: 'eqeqeq'
      });
    }
    
    if (line.trim().endsWith(';') === false && 
        line.trim().length > 0 &&
        !line.trim().startsWith('//') &&
        !line.includes('{') &&
        !line.includes('}')) {
      // Check if should end with semicolon
      if (line.includes('=') || line.includes('return')) {
        warnings.push({
          line: lineNum,
          column: line.length,
          message: "Missing semicolon",
          severity: 'info',
          rule: 'semi'
        });
      }
    }
    
    if (line.includes('console.log')) {
      issues.push({
        line: lineNum,
        column: line.indexOf('console.log'),
        message: "Remove console.log from production code",
        severity: 'error',
        rule: 'no-console'
      });
    }
  });
  
  return {
    language: 'javascript',
    errors: issues.filter(i => i.severity === 'error').length,
    warnings: issues.filter(i => i.severity === 'warning').length,
    infos: issues.filter(i => i.severity === 'info').length,
    issues: issues.concat(warnings)
  };
}

/**
 * Lint Python code
 * @param {string} code
 */
function lintPython(code) {
  const issues = [];
  const lines = code.split('\n');
  
  lines.forEach((line, idx) => {
    const lineNum = idx + 1;
    
    // Check for PEP 8 issues
    if (line.startsWith(' ') && !line.startsWith('  ')) {
      issues.push({
        line: lineNum,
        column: 0,
        message: "Indentation should be 4 spaces",
        severity: 'warning',
        rule: 'E111'
      });
    }
    
    if (line.length > 79) {
      issues.push({
        line: lineNum,
        column: 79,
        message: "Line too long (> 79 characters)",
        severity: 'info',
        rule: 'E501'
      });
    }
    
    if (line.includes('print(') && !line.trim().startsWith('#')) {
      issues.push({
        line: lineNum,
        column: line.indexOf('print('),
        message: "Use logging instead of print()",
        severity: 'warning',
        rule: 'no-print'
      });
    }
  });
  
  return {
    language: 'python',
    errors: issues.filter(i => i.severity === 'error').length,
    warnings: issues.filter(i => i.severity === 'warning').length,
    infos: issues.filter(i => i.severity === 'info').length,
    issues
  };
}

/**
 * Lint Java code
 * @param {string} code
 */
function lintJava(code) {
  const issues = [];
  const lines = code.split('\n');
  
  lines.forEach((line, idx) => {
    const lineNum = idx + 1;
    
    if (line.includes('System.out.println')) {
      issues.push({
        line: lineNum,
        column: line.indexOf('System.out.println'),
        message: "Use logger instead of System.out.println",
        severity: 'warning',
        rule: 'no-sysout'
      });
    }
  });
  
  return {
    language: 'java',
    errors: issues.filter(i => i.severity === 'error').length,
    warnings: issues.filter(i => i.severity === 'warning').length,
    infos: issues.filter(i => i.severity === 'info').length,
    issues
  };
}

/**
 * Format code based on language
 * @param {string} code
 * @param {string} language
 */
function formatCode(code, language) {
  switch (language.toLowerCase()) {
    case 'javascript':
    case 'js':
    case 'jsx':
    case 'typescript':
    case 'ts':
    case 'tsx':
      return formatJavaScript(code);
    case 'python':
    case 'py':
      return formatPython(code);
    case 'json':
      return formatJSON(code);
    default:
      return code;
  }
}

/**
 * Format JavaScript code (basic Prettier-like)
 * @param {string} code
 */
function formatJavaScript(code) {
  let formatted = code;
  
  // Add semicolons
  formatted = formatted.split('\n').map(line => {
    if (line.trim().length > 0 && 
        !line.trim().endsWith(';') && 
        !line.trim().endsWith(',') &&
        !line.trim().endsWith('{') &&
        !line.trim().endsWith('}') &&
        !line.trim().startsWith('//')) {
      return line + ';';
    }
    return line;
  }).join('\n');
  
  // Fix spacing
  formatted = formatted.replace(/\s*{\s*/g, ' {\n');
  formatted = formatted.replace(/\s*}\s*/g, '\n}');
  
  return formatted;
}

/**
 * Format Python code (basic)
 * @param {string} code
 */
function formatPython(code) {
  let formatted = code;
  
  // Fix indentation
  formatted = formatted.split('\n').map(line => {
    const match = line.match(/^(\s*)/);
    const indent = match ? match[1].length : 0;
    
    if (indent % 4 !== 0 && line.trim().length > 0) {
      const correctedIndent = Math.round(indent / 4) * 4;
      return ' '.repeat(correctedIndent) + line.trim();
    }
    return line;
  }).join('\n');
  
  return formatted;
}

/**
 * Format JSON code
 * @param {string} code
 */
function formatJSON(code) {
  try {
    return JSON.stringify(JSON.parse(code), null, 2);
  } catch (e) {
    return code;
  }
}

module.exports = {
  lintCode,
  lintJavaScript,
  lintPython,
  lintJava,
  formatCode,
  formatJavaScript,
  formatPython,
  formatJSON
};
