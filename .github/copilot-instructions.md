# CodeDude IDE - AI Agent Instructions

**Purpose:** Guide AI coding agents through CodeDude's architecture, conventions, and workflows.

## 🏗️ System Architecture

CodeDude is a **full-stack collaborative IDE** with 4 major systems:

### Layers
```
Frontend (React 18 + Vite) → REST API (Express.js) → MongoDB
                     ↓
              Socket.io (Real-time)
```

### Feature Areas
1. **Chat & AI** - DeepSeek API integration for code assistance
2. **Code Execution** - Multi-language code runner (Python, JavaScript, etc.)
3. **Notebook** - Google Colab-like cells with language selection
4. **Collaboration** - Real-time code sharing via WebSocket + JWT auth
5. **Project Management** (NEW) - Branching, Issues, Releases, Webhooks

## 📁 Directory Structure

```
backend/
├── models/              # Mongoose schemas (User, Project, Branch, Issue, Release, Webhook, etc.)
├── controllers/         # Business logic for each feature (12 controllers)
├── routes/              # API endpoint definitions (15 route files)
├── middleware/          # JWT auth, RBAC, error handling
├── utils/               # Helpers: codeExecutor, collaboration, webhooks
├── config/              # Database connection
└── server.js            # Express app setup, route mounting, Socket.io config

frontend/
├── src/
│   ├── components/      # React components (Dashboard, Chat, ProjectManagement, etc.)
│   ├── pages/           # Full-page views (Login, Dashboard)
│   └── utils/           # API client (axios), helpers
└── vite.config.js       # Build configuration
```

## 🔐 Authentication Pattern

**All backend routes require JWT authentication** (except `/auth/login`, `/auth/register`):

```javascript
// Example route protection
const authMiddleware = require('../middleware/authMiddleware');
router.post('/branches', authMiddleware, branchController.createBranch);

// authMiddleware extracts userId from "Authorization: Bearer TOKEN"
// req.userId is then available in controllers
```

**Key Pattern:** Extract user from JWT, validate project membership, check permissions:
```javascript
const user = await User.findById(req.userId);
if (!user) return res.status(401).json({ message: 'User not found' });
```

## 🗄️ Database Models - Key Relationships

### Core Models
- **User** - Users with roles (owner, admin, editor)
- **Project** - Belongs to user, has members, has multiple resources
- **Activity** - Logs all user actions (auto-tracked)

### NEW Models (February 2026)
- **Branch** - Git-like branches with merge logic, conflict detection
- **Issue** - Bug/feature tracking with 6 types, 4 priorities, 4 statuses
- **Release** - Semantic versioning with changelog generation
- **Webhook** - External integrations with HMAC-SHA256 signatures, delivery retry logic

**Pattern:** All new models include `projectId` (multi-tenancy), `createdBy`, `createdAt` timestamps.

## 🔌 API Endpoint Conventions

### Routes & Controllers Match 1:1
- `branchRoutes.js` → `branchController.js`
- `issueRoutes.js` → `issueController.js`
- etc.

### Endpoint Naming
```
POST   /api/{resource}/:projectId/{resource}          # Create
GET    /api/{resource}/:projectId/{resource}          # List (with filters)
GET    /api/{resource}/:projectId/{resource}/:id      # Get single
PUT    /api/{resource}/:projectId/{resource}/:id      # Update
DELETE /api/{resource}/:projectId/{resource}/:id      # Delete
POST   /api/{resource}/:projectId/{resource}/:id/action # Custom action
```

### Response Format
All responses use consistent JSON structure:
```javascript
// Success (200/201)
{ message: "...", data: {...} }

// Error (400/403/404/500)
{ message: "...", error: "..." }
```

## ⚡ Real-Time Events (Socket.io)

**Naming Convention:** `{feature}-{action}` (e.g., `branch-created`, `issue-updated`)

**Event Types:**
- `branch-created`, `branch-deleted`, `branch-merged`
- `issue-created`, `issue-updated`, `issue-commented`
- `release-created`, `release-published`
- `webhook-delivered`

**Broadcasting Pattern:**
```javascript
// In controller after creating resource
io.to(`project-${projectId}`).emit('branch-created', { branch: newBranch });

// In frontend component
socket.on('branch-created', (data) => {
  setBranches([data.branch, ...branches]);
});
```

## 🛠️ Common Development Workflows

### Adding a New Feature (API Endpoint)
1. **Create model** in `backend/models/{Feature}.js` with `projectId` index
2. **Create controller** in `backend/controllers/{feature}Controller.js`
3. **Create routes** in `backend/routes/{feature}Routes.js`
4. **Mount routes** in `backend/server.js`: `app.use('/api/{feature}', {feature}Routes);`
5. **Add Socket.io event** in `backend/utils/projectManagementCollaboration.js`
6. **Create React component** in `frontend/src/components/{Feature}.jsx`

### Testing API Endpoints
```bash
# Terminal: Start backend on port 5000
cd backend && npm start

# Terminal: Test with curl
curl -X POST http://localhost:5000/api/branches/PROJECT_ID/branches \
  -H "Authorization: Bearer JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"feature/new-ui"}'
```

### Debugging Frontend Issues
- Check **browser console** (F12) for errors
- Check **Network tab** for API call responses
- Use **Socket.io DevTools** to inspect real-time events

## 📋 Project-Specific Conventions

### File Naming
- Controllers: `{featureName}Controller.js` (camelCase)
- Routes: `{featureName}Routes.js` (camelCase)
- Models: `{FeatureName}.js` (PascalCase)
- Components: `{FeatureName}.jsx` (PascalCase)

### Error Handling
**Pattern:** Try-catch with consistent HTTP status codes
```javascript
try {
  // operation
} catch (error) {
  console.error('Feature error:', error);
  return res.status(500).json({ message: 'Operation failed', error: error.message });
}
```

### Validation
**Pattern:** Validate before database operations
```javascript
if (!name || name.trim().length === 0) {
  return res.status(400).json({ message: 'Name is required' });
}
```

### Permission Checking
**Pattern:** Verify user owns/is member of project
```javascript
const project = await Project.findById(projectId);
if (!project || !project.members.includes(req.userId)) {
  return res.status(403).json({ message: 'Access denied' });
}
```

## 🔒 Security Patterns

### JWT Authentication
- Token expires in 7 days
- Stored in frontend `localStorage`
- Sent in `Authorization: Bearer` header
- Extracted by `authMiddleware` on protected routes

### Webhook Signatures
- Use HMAC-SHA256: `crypto.createHmac('sha256', secret).update(payload).digest('hex')`
- Send in `X-CodeDude-Signature` header
- External services verify signature to prevent spoofing

### Input Validation
- Trim strings: `value.trim()`
- Validate enums: `['draft', 'released', 'deprecated'].includes(status)`
- Check array lengths for multi-selects

## 📊 Critical Files for Each Feature

### Branching System
- Model: `backend/models/Branch.js` (74 lines)
- Controller: `backend/controllers/branchController.js` (280 lines) - includes `detectConflicts()` algorithm
- Routes: `backend/routes/branchRoutes.js` (9 endpoints)
- Component: `frontend/src/components/BranchManager.jsx` (240 lines)

### Issue Tracking
- Model: `backend/models/Issue.js` (118 lines)
- Controller: `backend/controllers/issueController.js` (233 lines) - includes filtering & stats
- Routes: `backend/routes/issueRoutes.js` (8 endpoints)
- Component: `frontend/src/components/IssueTracker.jsx` (280 lines)

### Release Management
- Model: `backend/models/Release.js` (105 lines)
- Controller: `backend/controllers/releaseController.js` (285 lines) - includes `generateChangelog()`
- Routes: `backend/routes/releaseRoutes.js` (10 endpoints)
- Component: `frontend/src/components/ReleaseManager.jsx` (210 lines)

### Webhooks
- Model: `backend/models/Webhook.js` (110 lines) - includes delivery history
- Controller: `backend/controllers/webhookController.js` (365 lines) - includes retry logic with exponential backoff
- Routes: `backend/routes/webhookRoutes.js` (8 endpoints)
- Component: `frontend/src/components/WebhookManager.jsx` (350 lines)

### Integration Hub
- Component: `frontend/src/components/ProjectManagement.jsx` (80 lines) - tabs routing to all features

## 🚀 Quick Commands

```bash
# Backend
cd backend && npm start              # Port 5000
cd backend && npm run dev            # Dev mode with nodemon

# Frontend
cd frontend && npm run dev           # Port 5173 (Vite)
cd frontend && npm run build         # Production build

# Both (from root)
./start.sh                          # Linux/Mac
start.bat                           # Windows
```

## 🔗 Key Integration Points

### Frontend ↔ Backend Communication
- **REST API:** Axios (frontend) → Express routes → Controllers → MongoDB
- **Real-time:** Socket.io events broadcast to all project members
- **Authentication:** JWT token in Authorization header

### Code Execution Pipeline
- User writes code in notebook cell
- Frontend: `POST /compile/execute` with code & language
- Backend: `codeExecutor.js` runs code in subprocess
- Backend: Logs to `Activity` model (auto-tracked for audit)
- Frontend: Displays output or error

### Webhook Delivery Flow
- Event triggered (e.g., `issue-created`)
- `webhookController.triggerWebhook()` finds active webhooks
- For each webhook: Generate signature → HTTP POST with retry logic
- Save delivery history (max 50 entries per webhook)

## 📚 Documentation References

| Document | Purpose |
|----------|---------|
| `BRANCHING_ISSUES_RELEASES_WEBHOOKS_COMPLETE.md` | 4,500+ word feature guide with API examples |
| `QUICK_INTEGRATION_GUIDE_COMPLETE.md` | Frontend integration steps & testing |
| `ARCHITECTURE_DIAGRAM.md` | Visual diagrams & data flows |
| `PROJECT_COMPLETION_SUMMARY.md` | Metrics & GitHub parity analysis |
| `VISUAL_ARCHITECTURE.md` | System architecture & code execution flow |

## ⚠️ Common Pitfalls

1. **Forgetting `projectId` in multi-tenant operations** - Always validate user has access to project
2. **Mixing `req.user` vs `req.userId`** - Use `req.userId` (string) from JWT, not an object
3. **Not handling Socket.io rooms** - Broadcast to `project-${projectId}` for per-project updates
4. **Missing error handling in async controllers** - Wrap in try-catch, return appropriate HTTP status
5. **Frontend not listening to Socket.io events** - Components must subscribe to update on changes

---

**Last Updated:** February 6, 2026  
**Total API Endpoints:** 76+ (across 15 route files)  
**Total Lines of Code:** 3,000+  
**Production Ready:** ✅ Yes
