# 📚 CodeBuddy - Complete Function Reference

**Generated:** December 6, 2025

---

## 📑 Table of Contents

1. [Backend Controllers](#backend-controllers)
2. [Backend Routes](#backend-routes)
3. [Backend Middleware & Utils](#backend-middleware--utilities)
4. [Frontend Components](#frontend-components)
5. [Frontend Hooks](#frontend-hooks)
6. [Frontend Context & Utils](#frontend-context--utilities)
7. [Real-time Collaboration (Socket.io)](#real-time-collaboration-socketio)
8. [Database Models](#database-models)
9. [API Endpoints Summary](#api-endpoints-summary)

---

## 🔙 Backend Controllers

### `authController.js` - Authentication Logic

| Function | Purpose | Parameters | Returns |
|----------|---------|------------|---------|
| **signup** | Register new user | `username, email, password, confirmPassword` | JWT token + user object |
| **login** | Authenticate user | `email, password` | JWT token + user object |
| **getProfile** | Get current user profile | None (uses auth token) | User object with stats |
| **updateProfile** | Update user profile | `username, avatar` | Updated user object |
| **generateToken** | Create JWT token | `userId` | Signed JWT string |

**Key Features:**
- Password hashing with bcryptjs
- JWT token generation (7-day expiry)
- Email & username uniqueness validation
- Profile update capability

---

### `chatController.js` - Chat & Project Management

#### Message Functions

| Function | Purpose | Parameters | Returns |
|----------|---------|------------|---------|
| **sendMessage** | Send message to AI | `projectId, message, codeSnippet` | User message + AI response |
| **getMessages** | Fetch all project messages | `projectId` | Array of messages |
| **deleteMessage** | Delete a message | `messageId` | Success confirmation |

#### Project Functions

| Function | Purpose | Parameters | Returns |
|----------|---------|------------|---------|
| **createProject** | Create new project | `name, description, language` | Created project object |
| **getUserProjects** | Get all user projects | None | Array of projects (owned + member) |
| **getProject** | Get specific project | `projectId` | Project object with files |
| **updateProject** | Update project details | `projectId, name, description, language, notes` | Updated project object |
| **deleteProject** | Delete project | `projectId` | Success confirmation |

#### Team Management Functions

| Function | Purpose | Parameters | Returns |
|----------|---------|------------|---------|
| **inviteMember** | Invite user to project | `projectId, email, role` | Invitation object |
| **getProjectMembers** | Get project team members | `projectId` | Array of member objects |
| **removeMember** | Remove member from project | `projectId, memberId` | Updated project |
| **getMyInvitations** | Get pending invitations | None | Array of pending invitations |
| **acceptInvitation** | Accept project invitation | `invitationId` | Project details + role |
| **rejectInvitation** | Reject invitation | `invitationId` | Success confirmation |

#### Helper Functions

| Function | Purpose |
|----------|---------|
| **canUserAccessProject** | Check if user is owner or member |
| **readProjectFiles** | Read project file contents for AI context |

---

### `compileController.js` - Code Execution

| Function | Purpose | Parameters | Returns |
|----------|---------|------------|---------|
| **executeCode** | Execute code with Judge0/Piston | `code, language, projectId` | Execution result object |
| **getLanguages** | Get supported languages | None | Array of language objects |

**Supported Languages:** JavaScript, Python, Java, C++, C#, Go, Rust, PHP, Ruby, JSON, HTML, CSS

---

### `teamChatController.js` - Team Chat

| Function | Purpose | Parameters | Returns |
|----------|---------|------------|---------|
| **sendTeamMessage** | Send message to team | `projectId, message` | Message object |
| **getTeamMessages** | Get all team messages | `projectId` | Array of messages |
| **getTeamMessagesPaginated** | Get messages with pagination | `projectId, page, limit` | Paginated messages |
| **deleteTeamMessage** | Delete team message | `projectId, messageId` | Success confirmation |
| **editTeamMessage** | Edit team message | `projectId, messageId, content` | Updated message |
| **getUnreadCount** | Get unread message count | `projectId` | Count number |

---

## 🛣️ Backend Routes

### Authentication Routes (`authRoutes.js`)
```
POST   /api/auth/signup          - Register new user
POST   /api/auth/login           - Login user
GET    /api/auth/profile         - Get user profile (protected)
PUT    /api/auth/profile         - Update profile (protected)
```

### Chat Routes (`chatRoutes.js`)
```
POST   /api/chat/send            - Send message to AI (protected)
GET    /api/chat/messages/:id    - Get project messages (protected)
DELETE /api/chat/message/:id     - Delete message (protected)

POST   /api/chat/project         - Create project (protected)
GET    /api/chat/projects        - Get user projects (protected)
GET    /api/chat/project/:id     - Get project details (protected)
PUT    /api/chat/project/:id     - Update project (protected)
DELETE /api/chat/project/:id     - Delete project (protected)

POST   /api/chat/project/:id/members/invite    - Invite member (protected)
GET    /api/chat/project/:id/members           - Get members (protected)
DELETE /api/chat/project/:id/members/:memberId - Remove member (protected)

GET    /api/chat/invitations              - Get my invitations (protected)
POST   /api/chat/invitation/:id/accept    - Accept invitation (protected)
POST   /api/chat/invitation/:id/reject    - Reject invitation (protected)

POST   /api/chat/upload          - Upload files (protected)
```

### Code Compilation Routes (`compileRoutes.js`)
```
POST   /api/compile/execute      - Execute code (protected)
GET    /api/compile/languages    - Get supported languages (protected)
```

### Team Chat Routes (`teamChatRoutes.js`)
```
POST   /api/team-chat/project/:id/message           - Send team message (protected)
GET    /api/team-chat/project/:id/messages          - Get team messages (protected)
GET    /api/team-chat/project/:id/messages/paginated - Paginated messages (protected)
DELETE /api/team-chat/project/:id/message/:id       - Delete message (protected)
PUT    /api/team-chat/project/:id/message/:id       - Edit message (protected)
GET    /api/team-chat/project/:id/unread-count      - Get unread count (protected)
```

### File & Folder Routes (`folders.js`)
```
POST   /api/folders/create        - Create folder (protected)
DELETE /api/folders/delete/:id    - Delete folder (protected)
POST   /api/files/upload          - Upload files (protected)
GET    /api/files/:projectId      - Get project files (protected)
DELETE /api/files/:fileId         - Delete file (protected)
```

### Commit Routes (`commits.js`)
```
POST   /api/commits/create        - Create commit (protected)
GET    /api/commits/:projectId    - Get commit history (protected)
GET    /api/commits/:commitId     - Get specific commit (protected)
POST   /api/commits/:commitId/revert - Revert to commit (protected)
```

---

## 🔧 Backend Middleware & Utilities

### Middleware (`middleware/authMiddleware.js`)

| Function | Purpose | Parameters | Returns |
|----------|---------|------------|---------|
| **authMiddleware** | JWT verification | `req, res, next` | Sets `req.userId` if valid |

---

### Utilities

#### Code Executor (`utils/codeExecutor.js`)

| Function | Purpose |
|----------|---------|
| **executeCode** | Main executor - tries Judge0, falls back to Piston |
| **executeWithJudge0** | Execute via Judge0 API (primary) |
| **pollJudge0Result** | Poll for Judge0 execution results |
| **executeWithPiston** | Execute via Piston API (fallback) |
| **parseLanguageId** | Map language names to Judge0 IDs |

#### Collaboration (`utils/collaboration.js`)

| Function | Purpose |
|----------|---------|
| **setupCollaboration** | Initialize Socket.io connection handlers |
| **saveActivityToDatabase** | Persist activity to MongoDB |
| **updatePresence** | Broadcast user presence updates |
| **notifyCodeChange** | Notify team of code changes |
| **broadcastExecution** | Broadcast code execution results |

#### File Reader (`utils/fileReader.js`)

| Function | Purpose |
|----------|---------|
| **readProjectFiles** | Read project files for AI context |
| **getFileLanguage** | Detect file language from extension |

#### DeepSeek Integration (`utils/deepseekClient.js`)

| Function | Purpose |
|----------|---------|
| **chat** | Send message to DeepSeek AI |
| **buildSystemPrompt** | Build context-aware system prompt |

#### Commit Manager (`utils/commitManager.js`)

| Function | Purpose |
|----------|---------|
| **createCommit** | Save code version with message |
| **getCommitHistory** | Get all commits for project |
| **revertToCommit** | Restore previous code version |

#### Folder Manager (`utils/folderManager.js`)

| Function | Purpose |
|----------|---------|
| **createFolder** | Create project folder |
| **deleteFolder** | Delete folder recursively |
| **moveFile** | Move file to folder |

---

## 🎨 Frontend Components

All React functional components using Hooks

### IDEWorkspace.jsx
**Purpose:** Main IDE workspace component
**Key Functions:**
- `handleFileSelect()` - Select file from tree
- `handleCodeChange()` - Update editor code
- `handleCommit()` - Save version with message
- `handleExecuteCode()` - Run code
- `handleCreateFolder()` - Create new folder
- `handleDeleteItem()` - Delete file/folder

### FileTree.jsx
**Purpose:** Project file/folder browser
**Key Functions:**
- `handleFileOpen()` - Open file in editor
- `handleFolderToggle()` - Expand/collapse folder
- `handleDelete()` - Delete file or folder
- `handleCreateFolder()` - Create folder

### EditorPanel.jsx
**Purpose:** Monaco code editor with syntax highlighting
**Key Functions:**
- `handleEditorChange()` - Track code changes
- `handleLanguageChange()` - Change language mode

### TeamPresence.jsx
**Purpose:** Show team members and activity feed
**Key Functions:**
- `displayTeamMembers()` - Render online team
- `displayActivityFeed()` - Show all project activities

### CommitDialog.jsx
**Purpose:** Commit code dialog
**Key Functions:**
- `handleCommit()` - Save commit with message
- `showCommitHistory()` - Display version history

### CodeExecutor.jsx
**Purpose:** Execute and display code output
**Key Functions:**
- `handleExecute()` - Run code and show result
- `displayOutput()` - Show execution output

### ConsolePanel.jsx
**Purpose:** Display code execution console
**Key Functions:**
- `clearConsole()` - Clear output
- `displayError()` - Show error messages

### Login.jsx
**Purpose:** User authentication page
**Key Functions:**
- `handleLogin()` - Submit login form
- `validateCredentials()` - Validate email/password

### Register.jsx
**Purpose:** User registration page
**Key Functions:**
- `handleRegister()` - Submit registration
- `validateForm()` - Validate all fields

### Dashboard.jsx
**Purpose:** Main dashboard with project list
**Key Functions:**
- `handleCreateProject()` - Create new project
- `handleSelectProject()` - Select project
- `handleDeleteProject()` - Delete project

---

## 🪝 Frontend Hooks

### `useCollaboration.js`
**Real-time collaboration hook**

| Function | Purpose | Returns |
|----------|---------|---------|
| **useCollaboration** | Manage WebSocket & activities | Object with team data & methods |
| **updatePresence** | Request presence update | Void |
| **notifyCodeChange** | Broadcast code change | Void |
| **notifyCodeExecution** | Broadcast execution | Void |
| **notifyCommit** | Broadcast commit | Void |
| **shareExecutionResult** | Share execution output | Void |

**Socket Events Handled:**
- `user-joined` - User enters project
- `user-left` - User leaves project
- `presence-update` - Team member status
- `activity-history` - Load all activities
- `file-opened` - File opened by teammate
- `file-closed` - File closed by teammate
- `code-change` - Code changed by teammate
- `code-committed` - Commit by teammate
- `folder-created` - Folder created by teammate
- `folder-deleted` - Folder deleted by teammate
- `execution` - Code execution by teammate
- `code-executing` - Execution started

### `useAuth.js`
**Authentication context hook**

| Function | Purpose | Returns |
|----------|---------|---------|
| **useAuth** | Access auth context | Auth state & methods |

**Returns Object:**
```javascript
{
  user,                 // Current user object
  isAuthenticated,      // Boolean
  login(),              // Login function
  logout(),             // Logout function
  signup(),             // Register function
  updateProfile(),      // Update user profile
  loading,              // Loading state
  error                 // Error messages
}
```

### Custom Hooks

| Hook | Purpose | Returns |
|------|---------|---------|
| **useFetch** | API data fetching | Data, loading, error |
| **useLocalStorage** | Browser storage | Value, setter |
| **useDebounce** | Debounce values | Debounced value |

---

## 🎯 Frontend Context & Utilities

### Context (`context/AuthContext.jsx`)

| Component | Purpose |
|-----------|---------|
| **AuthProvider** | Wrapper component for auth |
| **AuthContext** | Context object |

**Provides:**
- `user` - Current user
- `isAuthenticated` - Auth status
- `login()` - Login function
- `logout()` - Logout function
- `signup()` - Register function

### Utilities (`utils/`)

#### API (`utils/api.js`)

| Function | Purpose |
|----------|---------|
| **setupAxios** | Configure Axios with token |
| **apiCall** | Make authenticated API requests |
| **uploadFile** | Upload file to backend |
| **fetchProjects** | Get user projects |
| **createProject** | Create new project |
| **sendMessage** | Send message to AI |
| **executeCode** | Execute code |

#### Helper Functions

| Function | Purpose |
|----------|---------|
| **formatDate** | Format timestamp |
| **truncateText** | Truncate long strings |
| **debounce** | Debounce function calls |
| **throttle** | Throttle function calls |

---

## 🔌 Real-time Collaboration (Socket.io)

### Server-Side Socket Events

#### Connection Events
```javascript
socket.on('join-project', data)        // User joins project
socket.on('disconnect', ...)           // User disconnects
socket.on('get-presence', projectId)   // Request team status
socket.on('get-activity', projectId)   // Request activity history
```

#### Editing Events
```javascript
socket.on('open-file', data)           // User opens file
socket.on('close-file', data)          // User closes file
socket.on('code-change', data)         // User edits code
```

#### Collaboration Events
```javascript
socket.on('code-committed', data)      // User commits code
socket.on('execute-code', data)        // User runs code
socket.on('execution-result', data)    // User shares output
```

### Client-Side Socket Events (Received)

```javascript
socket.on('user-joined', data)         // Team member joined
socket.on('user-left', data)           // Team member left
socket.on('presence-update', presence) // Team status update
socket.on('activity-history', activities) // Historical activities
socket.on('file-opened', data)         // Teammate opened file
socket.on('file-closed', data)         // Teammate closed file
socket.on('code-updated', data)        // Teammate's code change
socket.on('code-committed', data)      // Teammate committed
socket.on('execution', data)           // Teammate executed code
socket.on('folder-created', data)      // Folder created
socket.on('folder-deleted', data)      // Folder deleted
```

---

## 📊 Database Models

### User Model
```javascript
{
  username: String,
  email: String,
  password: String (hashed),
  avatar: String,
  totalMessages: Number,
  totalRequests: Number,
  isPremium: Boolean,
  createdAt: Date,
  updatedAt: Date
}

// Methods:
- comparePassword(password)  // Compare with hash
- generateToken()           // Create JWT
```

### Project Model
```javascript
{
  userId: ObjectId,         // Owner
  name: String,
  description: String,
  language: String,
  members: [{
    userId: ObjectId,
    role: String,           // 'owner', 'editor', 'viewer'
    joinedAt: Date
  }],
  files: [{
    fileName: String,
    fileSize: Number,
    fileType: String,
    fileUrl: String,
    uploadedBy: ObjectId,
    uploadedAt: Date
  }],
  activities: [{
    type: String,           // Activity type
    userName: String,
    userId: ObjectId,
    timestamp: Date,
    // ... type-specific fields
  }],
  notes: String,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Message Model
```javascript
{
  projectId: ObjectId,
  userId: ObjectId,
  sender: String,           // 'user' or 'ai'
  content: String,
  codeSnippet: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Commit Model
```javascript
{
  projectId: ObjectId,
  userId: ObjectId,
  message: String,
  code: String,             // Full code snapshot
  language: String,
  fileName: String,
  timestamp: Date,
  createdAt: Date
}
```

### Invitation Model
```javascript
{
  projectId: ObjectId,
  projectName: String,
  invitedBy: ObjectId,
  invitedByName: String,
  email: String,
  userId: ObjectId,         // Null until accepted
  role: String,
  status: String,           // 'pending', 'accepted', 'rejected'
  invitationToken: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Folder Model
```javascript
{
  projectId: ObjectId,
  folderName: String,
  parentFolderId: ObjectId, // null for root
  createdBy: ObjectId,
  createdAt: Date,
  updatedAt: Date
}
```

### CodeFile Model
```javascript
{
  projectId: ObjectId,
  folderId: ObjectId,       // null if in root
  fileName: String,
  content: String,
  language: String,
  uploadedBy: ObjectId,
  uploadedAt: Date,
  lastModified: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### TeamMessage Model
```javascript
{
  projectId: ObjectId,
  userId: ObjectId,
  userName: String,
  content: String,
  isRead: Boolean,
  readBy: [ObjectId],
  createdAt: Date,
  updatedAt: Date
}
```

---

## 📡 API Endpoints Summary

### Total Endpoints: 35+

**Authentication:** 4 endpoints
**Chat & Messages:** 7 endpoints
**Projects:** 5 endpoints
**Team Management:** 6 endpoints
**Code Compilation:** 2 endpoints
**Team Chat:** 6 endpoints
**Files & Folders:** 4 endpoints
**Commits:** 4 endpoints

---

## ⚡ Key Features Implemented

✅ **Real-time Collaboration**
- Live presence tracking
- Activity feed with 10+ event types
- Live code editing sync
- Team chat

✅ **Code Execution**
- Judge0 API (primary)
- Piston API (fallback)
- 12 supported languages
- Real-time output

✅ **Version Control**
- Commit system with messages
- Revert to previous versions
- Commit history with timestamps

✅ **File Management**
- Hierarchical folder structure
- File uploads
- Code editor with syntax highlighting
- File tree navigation

✅ **Team Management**
- Invite users by email
- Role-based access (owner, editor, viewer)
- Activity tracking per user
- Team presence indicators

✅ **Authentication & Security**
- JWT token-based auth
- Password hashing (bcryptjs)
- Protected routes
- Rate limiting ready

---

## 🎓 Function Statistics

| Category | Count |
|----------|-------|
| **Backend Controllers** | 25+ |
| **Frontend Components** | 12+ |
| **Frontend Hooks** | 3+ |
| **WebSocket Events** | 20+ |
| **API Endpoints** | 35+ |
| **Database Methods** | 15+ |
| **Utility Functions** | 30+ |
| **Total Functions** | **140+** |

---

**Last Updated:** December 6, 2025
**Project:** CodeBuddy - AI-Powered Collaborative IDE
**Status:** Production Ready ✅
