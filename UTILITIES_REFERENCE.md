# 🔧 CodeBuddy - Utilities & Helpers Reference

**Complete list of all utility functions, helpers, and managers implemented**

---

## Backend Utilities (`backend/utils/`)

### 1. `cursorManager.js`
**Purpose:** Track real-time cursor positions for multiple users

**Exported Functions:**
- `updateCursorPosition(projectId, userId, userName, fileId, line, column, color)` - Update user cursor
- `getFileCursors(projectId, fileId)` - Get all cursors in a file
- `getProjectCursors(projectId)` - Get all cursors in project
- `removeCursor(projectId, userId)` - Remove cursor when user disconnects
- `removeProjectCursors(projectId)` - Clear all project cursors
- `getCursorColor(index)` - Assign unique color to cursor (8 colors)

**Usage:**
```javascript
const { updateCursorPosition, getFileCursors } = require('./utils/cursorManager');

const cursor = updateCursorPosition(projectId, userId, 'John', fileId, 10, 5, '#FF6B6B');
const cursors = getFileCursors(projectId, fileId);
```

---

### 2. `diffGenerator.js`
**Purpose:** Generate diffs and detect merge conflicts

**Exported Functions:**
- `generateDiff(oldCode, newCode)` - Create line-by-line diff
- `generateHash(code)` - Create SHA256 hash of code
- `reverseDiff(newCode, changes)` - Reverse diff application
- `detectConflicts(baseCode, version1, version2)` - Find merge conflicts
- `mergeVersions(baseCode, version1, version2)` - Intelligently merge versions

**Usage:**
```javascript
const { generateDiff, detectConflicts, mergeVersions } = require('./utils/diffGenerator');

const diff = generateDiff(oldCode, newCode);
const conflicts = detectConflicts(baseCode, version1, version2);
const merged = mergeVersions(baseCode, version1, version2);
```

**Returns:**
```javascript
// Diff Object
{
  changes: [
    { type: 'add'|'remove'|'modify', lineNumber, content, timestamp },
    ...
  ],
  stats: { added, removed, modified, total },
  hash: '8-char-hex'
}

// Conflict Detection
{
  hasConflicts: boolean,
  conflicts: [{ lineNumber, user1, user2, severity }],
  count: number
}
```

---

### 3. `linter.js`
**Purpose:** Lint and format code in multiple languages

**Exported Functions:**
- `lintCode(code, language)` - Lint code based on language
- `lintJavaScript(code)` - JavaScript/TypeScript linting
- `lintPython(code)` - Python PEP 8 linting
- `lintJava(code)` - Java code analysis
- `formatCode(code, language)` - Format code
- `formatJavaScript(code)` - JavaScript formatter
- `formatPython(code)` - Python formatter
- `formatJSON(code)` - JSON formatter

**Usage:**
```javascript
const { lintCode, formatCode } = require('./utils/linter');

const lintResult = await lintCode(code, 'javascript');
const formatted = formatCode(code, 'python');
```

**Returns:**
```javascript
// Lint Result
{
  language: 'javascript',
  errors: number,
  warnings: number,
  infos: number,
  issues: [
    {
      line, column, message, severity: 'error'|'warning'|'info', rule
    }
  ]
}
```

---

### 4. `testRunner.js`
**Purpose:** Run unit tests and parse results

**Exported Functions:**
- `runTests(projectId, language, testFile)` - Execute tests
- `parseTestOutput(output, language)` - Parse results
- `parseJestOutput(output)` - Parse Jest output
- `parsePytestOutput(output)` - Parse Pytest output
- `parseMavenOutput(output)` - Parse Maven output
- `generateTestTemplate(language, fileName)` - Generate test boilerplate

**Usage:**
```javascript
const { runTests, generateTestTemplate } = require('./utils/testRunner');

const result = await runTests(projectId, 'javascript', 'tests/app.test.js');
const template = generateTestTemplate('python', 'math.py');
```

**Returns:**
```javascript
// Test Result
{
  projectId, language, success, exitCode, duration,
  output: 'stdout',
  errors: 'stderr',
  timestamp,
  summary: {
    passed, failed, skipped, total,
    coverage?: { lines, percentage }
  }
}
```

---

### 5. `typingIndicators.js`
**Purpose:** Track which users are typing in real-time

**Exported Functions:**
- `startTyping(projectId, userId, userName, fileId)` - Start typing
- `stopTyping(projectId, userId)` - Stop typing
- `getTypingUsersInFile(projectId, fileId)` - Get typing users in file
- `getProjectTypingUsers(projectId)` - Get all typing users
- `clearProjectTyping(projectId)` - Clear all project typing

**Usage:**
```javascript
const { startTyping, getTypingUsersInFile } = require('./utils/typingIndicators');

startTyping(projectId, userId, 'John', fileId);
const typingUsers = getTypingUsersInFile(projectId, fileId);
```

---

### 6. `collaboration.js` (Enhanced)
**Purpose:** Setup WebSocket events for real-time collaboration

**Exported Functions:**
- `setupCollaboration(io)` - Initialize all socket events
- `saveActivityToDatabase(projectId, activityData)` - Persist activity
- `updatePresence()` - Update team presence
- `notifyCodeChange(fileId, content, delta)` - Broadcast code change
- `broadcastExecution(result)` - Share execution output

**Socket Events:**
```javascript
// Connection
socket.on('join-project')          // User joins
socket.on('disconnect')             // User disconnects
socket.on('get-presence')           // Request users

// Editing
socket.on('code-change')            // Code updated
socket.on('open-file')              // File opened
socket.on('close-file')             // File closed
socket.on('cursor-position')        // Cursor moved
socket.on('user-typing')            // User typing

// Collaboration
socket.on('code-committed')         // Code committed
socket.on('execute-code')           // Code execution
socket.on('execution-result')       // Execution output

// Files
socket.on('folder-created')         // Folder created
socket.on('folder-deleted')         // Folder deleted
socket.on('file-uploaded')          // File uploaded
```

---

## Frontend Context & Providers

### 1. `frontend/src/context/ThemeContext.jsx`
**Purpose:** Manage dark/light theme globally

**Exported:**
- `ThemeProvider` - Wrapper component
- `useTheme()` - Hook to access theme state

**Usage:**
```jsx
import { ThemeProvider, useTheme } from './context/ThemeContext';

// Wrap app
<ThemeProvider>
  <App />
</ThemeProvider>

// Use in component
function MyComponent() {
  const { isDark, toggleTheme } = useTheme();
  return <button onClick={toggleTheme}>Toggle</button>;
}
```

---

### 2. `frontend/src/context/NotificationContext.jsx`
**Purpose:** Global notification system

**Exported:**
- `NotificationProvider` - Wrapper component
- `useNotification()` - Hook to trigger notifications
- `NotificationToast` - Toast component
- `NotificationContainer` - Container for toasts

**Usage:**
```jsx
function MyComponent() {
  const { notify } = useNotification();

  notify.success('Success!', 'Operation completed');
  notify.error('Error!', 'Something went wrong');
  notify.warning('Warning!', 'Be careful');
  notify.info('Info', 'Just so you know');
}
```

---

## Frontend Utilities

### 1. `frontend/src/utils/keyboardShortcuts.js`
**Purpose:** Manage keyboard shortcuts system-wide

**Exported:**
- `keyboardShortcuts` - Object with all shortcuts defined
- `parseKeyboardEvent(event)` - Extract keys from keyboard event
- `matchesShortcut(event, shortcutKeys)` - Check if event matches shortcut
- `formatShortcut(keys, isMac)` - Format for display (Ctrl+S)
- `getShortcutForAction(action)` - Find shortcut by action
- `useKeyboardShortcuts(callbacks)` - Hook for global shortcuts

**Available Shortcuts:**
```javascript
// File operations
'save' → Ctrl+S (Cmd+S Mac)
'commit' → Ctrl+Shift+C
'open-file' → Ctrl+O

// Code execution
'run-code' → Ctrl+Enter
'run-tests' → Ctrl+Shift+T

// Editor
'format-code' → Alt+Shift+F
'find' → Ctrl+F
'find-replace' → Ctrl+H

// Navigation
'go-to-line' → Ctrl+G
'toggle-sidebar' → Ctrl+B
'toggle-terminal' → Ctrl+`

// View
'toggle-dark-mode' → Ctrl+Shift+D
'open-command-palette' → Ctrl+Shift+P
'add-comment' → Ctrl+/
```

**Usage:**
```jsx
import { useKeyboardShortcuts } from '../utils/keyboardShortcuts';

function Editor() {
  useKeyboardShortcuts({
    'save-file': () => saveFile(),
    'execute-code': () => runCode(),
    'format-code': () => formatCode()
  });
}
```

---

## Frontend Components

### 1. `frontend/src/components/ThemeToggle.jsx`
**Button to toggle dark/light mode**
- Shows sun icon in dark mode
- Shows moon icon in light mode
- Smooth transitions
- Accessible button

---

### 2. `frontend/src/components/KeyboardShortcutsModal.jsx`
**Reference modal for keyboard shortcuts**
- Searchable shortcut list
- Categorized shortcuts
- Mac/Windows detection
- Keyboard navigation

**Usage:**
```jsx
<KeyboardShortcutsModal 
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
/>
```

---

### 3. `frontend/src/components/CommandPalette.jsx`
**Quick command execution interface**
- Fuzzy search
- Command categorization
- Arrow key navigation
- Enter to execute
- Escape to close

**Usage:**
```jsx
<CommandPalette 
  isOpen={showCommands}
  onClose={() => setShowCommands(false)}
  onCommand={(commandId) => executeCommand(commandId)}
/>
```

---

## Controllers (Business Logic)

### 1. `backend/controllers/codeReviewController.js`
**Functions:**
- `createReview` - Create pull request
- `getProjectReviews` - Get all reviews
- `getReview` - Get specific review
- `submitReview` - Approve/reject review
- `addLineComment` - Comment on code line
- `replyToComment` - Reply to comment
- `mergePullRequest` - Merge approved PR
- `closePullRequest` - Close PR
- `addComment` - Add general comment

---

### 2. `backend/controllers/envController.js`
**Functions:**
- `getEnvVariables` - Get environment config
- `addEnvVariable` - Add new variable
- `updateEnvVariable` - Update variable
- `deleteEnvVariable` - Remove variable
- `exportAsEnv` - Export as .env file
- `importEnvFile` - Import from .env file

---

### 3. `backend/controllers/analyticsController.js`
**Functions:**
- `getProjectAnalytics` - Get dashboard
- `getContributorLeaderboard` - Top contributors
- `getActivityTimeline` - Activity over time
- `getLanguageDistribution` - Code by language
- `getUserStats` - User contribution stats
- `refreshAnalytics` - Recalculate analytics

---

## Middleware

### 1. `backend/middleware/rbac.js`
**Functions:**
- `hasPermission(userRole, permission)` - Check permission
- `requirePermission(permission)` - Middleware
- `requireRole(roles)` - Middleware
- `auditLog(action)` - Logging middleware
- `getAvailableRoles()` - Get all roles
- `getRolePermissions(role)` - Get role permissions

**Roles & Permissions:**
```javascript
admin: [create, edit, delete, manage_members, view_analytics, ...]
owner: [create, edit, delete, manage_members, view_analytics, ...]
editor: [edit, execute, commit, create_files, view_analytics, ...]
reviewer: [view, view_analytics, create_comments, review_code, ...]
viewer: [view, view_analytics]
guest: [view]
```

---

## Models (Database Schemas)

### 1. `backend/models/CodeReview.js`
**Fields:**
- projectId, title, description
- sourceFileId, oldCode, newCode, diff
- status, author, reviewers
- lineComments, comments
- mergedBy, rejectedReason

**Methods:** (Standard Mongoose)

---

### 2. `backend/models/EnvVariable.js`
**Fields:**
- projectId, environment
- variables (key, value, isSecret, encryptedValue)
- createdBy, updatedBy

**Methods:**
- `encryptValue(value)` - Encrypt secrets
- `decryptValue(encryptedValue)` - Decrypt secrets

---

### 3. `backend/models/ProjectAnalytics.js`
**Fields:**
- codeMetrics, activityMetrics
- teamMetrics, testMetrics
- qualityMetrics, performanceMetrics
- trends

---

## Routes (API Endpoints)

### 1. `backend/routes/reviewRoutes.js` (8 endpoints)
- POST create review
- GET project reviews
- GET specific review
- POST submit review
- POST add comment
- POST reply comment
- POST merge PR
- POST close PR

### 2. `backend/routes/envRoutes.js` (7 endpoints)
- GET environment variables
- POST add variable
- PUT update variable
- DELETE delete variable
- GET export .env
- POST import .env

### 3. `backend/routes/analyticsRoutes.js` (6 endpoints)
- GET analytics dashboard
- GET leaderboard
- GET timeline
- GET languages
- GET user stats
- POST refresh

---

## Docker Configuration

### 1. `Dockerfile.frontend`
- Multi-stage build
- Node 18 Alpine
- React build process
- Serve static files

### 2. `Dockerfile.backend`
- Node 18 Alpine
- Dependencies install
- Server startup
- Port 8080

### 3. `docker-compose.yml`
- MongoDB service
- Backend service
- Frontend service
- Redis service (optional)
- Network configuration
- Volume management

### 4. `.dockerignore`
- Exclude unnecessary files
- Reduce image size
- Optimize builds

---

## Summary Statistics

| Category | Count |
|----------|-------|
| Backend Utils | 6 |
| Frontend Context | 2 |
| Frontend Utils | 1 |
| Frontend Components | 3 |
| Controllers | 3 |
| Middleware | 1 |
| Models | 3 |
| Routes | 3 |
| Docker Config | 4 |
| **TOTAL** | **26 Files** |

---

**All utilities are production-ready and fully documented!** ✅
