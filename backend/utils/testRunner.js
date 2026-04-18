/**
 * Test Runner - Execute and track unit tests
 * Supports Jest (JavaScript), Pytest (Python), JUnit (Java)
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

/**
 * Run tests for a project
 * @param {string} projectId
 * @param {string} language - 'javascript', 'python', 'java'
 * @param {string} testFile - Specific test file (optional)
 */
async function runTests(projectId, language, testFile = null) {
  return new Promise((resolve, reject) => {
    let testCommand;
    let args = [];
    
    switch (language.toLowerCase()) {
      case 'javascript':
      case 'js':
        testCommand = 'npm';
        args = ['test'];
        if (testFile) args.push(testFile);
        break;
      
      case 'python':
      case 'py':
        testCommand = 'pytest';
        if (testFile) {
          args = [testFile, '-v'];
        } else {
          args = ['tests/', '-v', '--tb=short'];
        }
        break;
      
      case 'java':
        testCommand = 'mvn';
        args = ['test'];
        break;
      
      default:
        reject(new Error(`Unsupported language: ${language}`));
        return;
    }
    
    const startTime = Date.now();
    let stdout = '';
    let stderr = '';
    
    const process = spawn(testCommand, args, {
      cwd: path.join(__dirname, `../../projects/${projectId}`)
    });
    
    process.stdout.on('data', (data) => {
      stdout += data.toString();
    });
    
    process.stderr.on('data', (data) => {
      stderr += data.toString();
    });
    
    process.on('close', (code) => {
      const duration = Date.now() - startTime;
      
      const result = {
        projectId,
        language,
        success: code === 0,
        exitCode: code,
        duration,
        output: stdout,
        errors: stderr,
        timestamp: new Date().toISOString()
      };
      
      // Parse test results
      result.summary = parseTestOutput(stdout, language);
      
      resolve(result);
    });
    
    process.on('error', (err) => {
      reject(err);
    });
  });
}

/**
 * Parse test output based on language
 * @param {string} output
 * @param {string} language
 */
function parseTestOutput(output, language) {
  switch (language.toLowerCase()) {
    case 'javascript':
      return parseJestOutput(output);
    case 'python':
      return parsePytestOutput(output);
    case 'java':
      return parseMavenOutput(output);
    default:
      return {
        passed: 0,
        failed: 0,
        skipped: 0,
        total: 0
      };
  }
}

/**
 * Parse Jest test output
 * @param {string} output
 */
function parseJestOutput(output) {
  const passMatch = output.match(/(\d+)\s+passed/i);
  const failMatch = output.match(/(\d+)\s+failed/i);
  const skipMatch = output.match(/(\d+)\s+skipped/i);
  
  const passed = passMatch ? parseInt(passMatch[1]) : 0;
  const failed = failMatch ? parseInt(failMatch[1]) : 0;
  const skipped = skipMatch ? parseInt(skipMatch[1]) : 0;
  
  return {
    passed,
    failed,
    skipped,
    total: passed + failed,
    coverage: extractJestCoverage(output)
  };
}

/**
 * Parse Pytest output
 * @param {string} output
 */
function parsePytestOutput(output) {
  const passMatch = output.match(/(\d+)\s+passed/);
  const failMatch = output.match(/(\d+)\s+failed/);
  const errorMatch = output.match(/(\d+)\s+error/);
  const skipMatch = output.match(/(\d+)\s+skipped/);
  
  const passed = passMatch ? parseInt(passMatch[1]) : 0;
  const failed = failMatch ? parseInt(failMatch[1]) : 0;
  const errors = errorMatch ? parseInt(errorMatch[1]) : 0;
  const skipped = skipMatch ? parseInt(skipMatch[1]) : 0;
  
  return {
    passed,
    failed,
    errors,
    skipped,
    total: passed + failed + errors
  };
}

/**
 * Parse Maven test output
 * @param {string} output
 */
function parseMavenOutput(output) {
  const passMatch = output.match(/Tests\s+run:\s+(\d+).*Failures:\s+(\d+).*Errors:\s+(\d+)/s);
  
  if (passMatch) {
    const total = parseInt(passMatch[1]);
    const failures = parseInt(passMatch[2]);
    const errors = parseInt(passMatch[3]);
    const passed = total - failures - errors;
    
    return {
      passed,
      failed: failures,
      errors,
      total
    };
  }
  
  return { passed: 0, failed: 0, errors: 0, total: 0 };
}

/**
 * Extract coverage from Jest output
 * @param {string} output
 */
function extractJestCoverage(output) {
  const coverageMatch = output.match(/Coverage\s+summary[\s\S]*?Lines\s*:\s*([\d.]+)%/);
  
  if (coverageMatch) {
    return {
      lines: parseFloat(coverageMatch[1]),
      percentage: parseFloat(coverageMatch[1])
    };
  }
  
  return null;
}

/**
 * Create test template file
 * @param {string} language
 * @param {string} fileName
 */
function generateTestTemplate(language, fileName) {
  const baseName = path.basename(fileName, path.extname(fileName));
  
  switch (language.toLowerCase()) {
    case 'javascript':
      return `describe('${baseName}', () => {
  test('should work', () => {
    // TODO: Write your test
    expect(true).toBe(true);
  });
});`;
    
    case 'python':
      return `import unittest
from ${baseName} import *

class Test${baseName.charAt(0).toUpperCase() + baseName.slice(1)}(unittest.TestCase):
  def test_example(self):
    # TODO: Write your test
    self.assertTrue(True)

if __name__ == '__main__':
  unittest.main()`;
    
    case 'java':
      return `import org.junit.Test;
import static org.junit.Assert.*;

public class ${baseName}Test {
  @Test
  public void testExample() {
    // TODO: Write your test
    assertTrue(true);
  }
}`;
    
    default:
      return '// TODO: Write your test';
  }
}

module.exports = {
  runTests,
  parseTestOutput,
  parseJestOutput,
  parsePytestOutput,
  parseMavenOutput,
  generateTestTemplate
};
