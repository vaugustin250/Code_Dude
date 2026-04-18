# 🏗️ ARCHITECTURE DIAGRAM - All 4 Features

```
┌────────────────────────────────────────────────────────────────────────┐
│                        CodeDude IDE - Complete                         │
└────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────┐
│   FRONTEND (React 18)    │
├──────────────────────────┤
│                          │
│  ProjectManagement.jsx   │ ◄─── Unified Dashboard
│  (Tab Navigation)        │
│      ├─ BranchManager    │ ◄─── Create/List/Merge Branches
│      ├─ IssueTracker     │ ◄─── Create/Track Issues
│      ├─ ReleaseManager   │ ◄─── Version Management
│      └─ WebhookManager   │ ◄─── External Integrations
│                          │
└──────────┬───────────────┘
           │
           │ REST API Calls + WebSocket Events
           │ (JWT Authentication)
           │
┌──────────▼───────────────────────────────────────────────────────────┐
│                  BACKEND (Node.js/Express)                           │
├────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌─── ROUTING LAYER ───────────────────────────────────────────┐   │
│  │                                                              │   │
│  │  /api/branches    ──► branchRoutes.js (9 endpoints)        │   │
│  │  /api/issues      ──► issueRoutes.js (8 endpoints)         │   │
│  │  /api/releases    ──► releaseRoutes.js (10 endpoints)      │   │
│  │  /api/webhooks    ──► webhookRoutes.js (8 endpoints)       │   │
│  │                                                              │   │
│  └──────────────────────────────────────────────────────────────┘   │
│           │                                                         │
│           ▼                                                         │
│  ┌─── CONTROLLER LAYER ────────────────────────────────────────┐   │
│  │                                                              │   │
│  │  branchController.js (280 lines)                           │   │
│  │    • createBranch()                                        │   │
│  │    • mergeBranch() + detectConflicts()                     │   │
│  │    • getBranchCommits()                                    │   │
│  │                                                              │   │
│  │  issueController.js (233 lines)                            │   │
│  │    • createIssue()                                         │   │
│  │    • updateIssue() + filterBy(status, priority)            │   │
│  │    • addComment()                                          │   │
│  │    • getIssueStats()                                       │   │
│  │                                                              │   │
│  │  releaseController.js (285 lines)                          │   │
│  │    • createRelease()                                       │   │
│  │    • publishRelease()                                      │   │
│  │    • generateChangelog()                                   │   │
│  │                                                              │   │
│  │  webhookController.js (365 lines)                          │   │
│  │    • createWebhook()                                       │   │
│  │    • deliverWebhook() + retry logic                        │   │
│  │    • triggerWebhook() on events                            │   │
│  │                                                              │   │
│  └──────────────────────────────────────────────────────────────┘   │
│           │                                                         │
│           ▼                                                         │
│  ┌─── MODEL LAYER (MongoDB) ────────────────────────────────────┐  │
│  │                                                               │  │
│  │  Branch                                                       │  │
│  │  ├─ name, description                                       │  │
│  │  ├─ isDefault, isProtected                                 │  │
│  │  ├─ latestCommit {hash, message, author, time}             │  │
│  │  └─ createdBy {userId, userName}                           │  │
│  │                                                               │  │
│  │  Issue                                                        │  │
│  │  ├─ title, description                                      │  │
│  │  ├─ type {bug|feature|...}, priority {critical|high|...}    │  │
│  │  ├─ status {open|in-progress|closed|on-hold}               │  │
│  │  ├─ assignees [], labels [], comments []                   │  │
│  │  ├─ dueDate, estimatedHours, actualHours                   │  │
│  │  └─ creator {userId, userName}                             │  │
│  │                                                               │  │
│  │  Release                                                      │  │
│  │  ├─ version (semantic), name                                │  │
│  │  ├─ status {draft|prerelease|released|deprecated}           │  │
│  │  ├─ releaseNotes, artifacts []                             │  │
│  │  ├─ relatedCommits [], relatedIssues []                    │  │
│  │  └─ releasedAt timestamp                                    │  │
│  │                                                               │  │
│  │  Webhook                                                      │  │
│  │  ├─ name, url                                               │  │
│  │  ├─ events [14 types]                                       │  │
│  │  ├─ secret (HMAC-SHA256)                                   │  │
│  │  ├─ deliveries [] {status, response, timestamp}             │  │
│  │  └─ retryPolicy {maxRetries, retryDelay}                   │  │
│  │                                                               │  │
│  └───────────────────────────────────────────────────────────────┘  │
│           │                                                         │
│           ▼                                                         │
│  ┌─── DATABASE LAYER (MongoDB Atlas) ────────────────────────────┐ │
│  │                                                                 │ │
│  │  Collections:                                                 │ │
│  │  • branches (indexes: projectId+name, projectId+isDefault)   │ │
│  │  • issues (indexes: projectId+status, projectId+priority)    │ │
│  │  • releases (indexes: projectId+version, projectId+status)   │ │
│  │  • webhooks (indexes: projectId+isActive)                    │ │
│  │                                                                 │ │
│  │  Relationships:                                              │ │
│  │  • Issue → Commits (via relatedCommits[])                    │ │
│  │  • Release → Commits (via relatedCommits[])                  │ │
│  │  • Release → Issues (via relatedIssues[])                    │ │
│  │  • Webhook → Deliveries (embedded array)                     │ │
│  │                                                                 │ │
│  └───────────────────────────────────────────────────────────────┘ │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│              REAL-TIME LAYER (Socket.io)                        │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Events Triggered by Controllers:                              │
│  ├─ branch-created, branch-deleted, branch-merged             │
│  ├─ issue-created, issue-updated, issue-deleted              │
│  ├─ release-created, release-published, release-deprecated    │
│  └─ webhook-created, webhook-tested                           │
│                                                                  │
│  Broadcasting:                                                  │
│  • Rooms: project-${projectId}                                │
│  • Receiver: All team members in project                      │
│  • Result: Instant UI updates across all clients              │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│            SECURITY LAYER (Authentication)                      │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Request Flow:                                                  │
│  1. Client sends JWT in Authorization header                  │
│  2. Middleware extracts userId from token                     │
│  3. Controller validates project membership                   │
│  4. Controller checks permission (owner/admin/editor)         │
│  5. Action executed or 403 Forbidden returned                 │
│                                                                  │
│  Webhook Security:                                             │
│  • HMAC-SHA256 signature in X-CodeDude-Signature              │
│  • Timestamp in X-CodeDude-Timestamp                          │
│  • Event type in X-CodeDude-Event                             │
│  • Verify: HMAC-SHA256(payload, secret) == signature          │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

---

## 🔄 DATA FLOW EXAMPLES

### Example 1: Merge Branch Flow
```
User clicks "Merge" Button
        │
        ▼
Frontend: mergeBranch(sourceBranchId, targetBranchName)
        │
        ▼
API: POST /api/branches/projectId/branches/sourceBranchId/merge
        │
        ▼
Backend: branchController.mergeBranch()
        │
        ├─ Validate permissions
        ├─ Fetch source & target branches
        ├─ Get commits from both branches
        ├─ detectConflicts() - 3-way merge
        ├─ If conflicts: return 409 to frontend
        ├─ If no conflicts: create merge commit
        ├─ Update target branch latest commit
        ├─ Save to MongoDB
        │
        ▼
Socket.io: Emit "branch-merged" event
        │
        ▼
Frontend: Auto-refresh branch list (all team members)
```

### Example 2: Webhook Delivery Flow
```
User creates Issue
        │
        ▼
issueController.createIssue()
        │
        ├─ Save issue to MongoDB
        ├─ Emit "issue-created" event
        │
        ▼
Backend: triggerWebhook(projectId, "issue.created", issueData)
        │
        ├─ Query active webhooks listening to "issue.created"
        ├─ For each webhook:
        │   ├─ Create payload {event, timestamp, data}
        │   ├─ Generate HMAC-SHA256(payload, webhook.secret)
        │   ├─ HTTP POST to webhook.url with signature header
        │   ├─ If 2xx: Mark success, save delivery
        │   ├─ If error: Retry up to maxRetries with delay
        │   └─ Save delivery history (last 50)
        │
        ▼
External Service: Receives webhook (e.g., Slack)
        │
        ├─ Verify HMAC signature
        ├─ Process payload
        └─ Send notification to channel
```

---

## 📦 COMPONENT RELATIONSHIPS

```
┌─────────────────────────────────────────┐
│   ProjectManagement (Router)            │
│   - Manages active tab state            │
│   - Routes to appropriate component     │
└──────────────┬──────────────────────────┘
               │
        ┌──────┴───────┬──────────┬──────────┐
        │              │          │          │
        ▼              ▼          ▼          ▼
   BranchManager  IssueTracker Release   WebhookManager
                              Manager
    API Calls:       API Calls: API Calls: API Calls:
    /branches       /issues    /releases  /webhooks
    
    State:          State:     State:     State:
    branches[]      issues[]   releases[] webhooks[]
    
    Events:         Events:    Events:    Events:
    branch-*        issue-*    release-*  webhook-*
```

---

## 🎯 FEATURE MATRIX

```
                │ Branching │  Issues  │ Releases │ Webhooks
────────────────┼───────────┼──────────┼──────────┼──────────
Create          │     ✅     │    ✅    │    ✅    │    ✅
Read            │     ✅     │    ✅    │    ✅    │    ✅
Update          │     ✅     │    ✅    │    ✅    │    ✅
Delete          │     ✅     │    ✅    │    ✅    │    ✅
─────────────────┼───────────┼──────────┼──────────┼──────────
List/Filter     │     ✅     │    ✅    │    ✅    │    ✅
Search          │     ⭕     │    ✅    │    ⭕    │    ⭕
Comments        │     ⭕     │    ✅    │    ⭕    │    ⭕
─────────────────┼───────────┼──────────┼──────────┼──────────
Merge/Publish   │     ✅     │    ⭕    │    ✅    │    ⭕
Status Tracking │     ✅     │    ✅    │    ✅    │    ⭕
─────────────────┼───────────┼──────────┼──────────┼──────────
Real-time       │     ✅     │    ✅    │    ✅    │    ✅
History         │     ✅     │    ✅    │    ✅    │    ✅
─────────────────┼───────────┼──────────┼──────────┼──────────

Legend: ✅ = Full Support | ⭕ = Partial/Not Applicable
```

---

## 📊 DATABASE SCHEMA SUMMARY

```
BRANCHES Collection
{
  _id: ObjectId,
  projectId: ObjectId (ref: Project),
  name: String (unique per project),
  description: String,
  isDefault: Boolean,
  isProtected: Boolean,
  protectionRules: {
    requireApprovals: Number,
    requireStatusChecks: Boolean
  },
  latestCommitHash: String,
  latestCommitMessage: String,
  latestCommitAuthor: {userId, userName},
  latestCommitTime: Date,
  createdBy: {userId, userName},
  createdAt: Date,
  updatedAt: Date
}

ISSUES Collection
{
  _id: ObjectId,
  projectId: ObjectId (ref: Project),
  title: String,
  description: String,
  type: Enum[bug|feature|enhancement|documentation|task|question],
  priority: Enum[low|medium|high|critical],
  status: Enum[open|in-progress|closed|on-hold],
  labels: [String],
  assignees: [{userId, userName, assignedAt}],
  creator: {userId, userName},
  relatedCommits: [ObjectId] (ref: Commit),
  relatedBranch: ObjectId (ref: Branch),
  comments: [{userId, userName, text, createdAt}],
  dueDate: Date,
  estimatedHours: Number,
  actualHours: Number,
  createdAt: Date,
  updatedAt: Date,
  closedAt: Date,
  closedBy: {userId, userName}
}

RELEASES Collection
{
  _id: ObjectId,
  projectId: ObjectId (ref: Project),
  version: String (semantic, unique per project),
  name: String,
  description: String,
  releaseNotes: String,
  branchName: String,
  relatedCommits: [ObjectId] (ref: Commit),
  relatedIssues: [ObjectId] (ref: Issue),
  status: Enum[draft|prerelease|released|deprecated],
  createdBy: {userId, userName},
  releasedAt: Date,
  artifacts: [{name, url, size, uploadedAt}],
  tags: [String],
  createdAt: Date,
  updatedAt: Date
}

WEBHOOKS Collection
{
  _id: ObjectId,
  projectId: ObjectId (ref: Project),
  name: String,
  url: String,
  events: [String],
  isActive: Boolean,
  secret: String (HMAC-SHA256),
  retryPolicy: {maxRetries, retryDelay},
  headers: Map<String, String>,
  deliveries: [{
    eventId: String,
    eventType: String,
    payload: Object,
    statusCode: Number,
    response: String,
    duration: Number,
    retryCount: Number,
    timestamp: Date
  }],
  createdBy: {userId, userName},
  lastDeliveredAt: Date,
  recentFailures: Number,
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🔌 API ENDPOINT SUMMARY

```
BRANCHING ENDPOINTS (9)
├─ POST   /api/branches/:projectId/branches
├─ GET    /api/branches/:projectId/branches
├─ GET    /api/branches/:projectId/branches/:branchId
├─ PUT    /api/branches/:projectId/branches/:branchId
├─ DELETE /api/branches/:projectId/branches/:branchId
├─ POST   /api/branches/:projectId/branches/:sourceBranchId/merge
├─ GET    /api/branches/:projectId/branches/:branchName/commits
├─ POST   /api/branches/:projectId/branches/conflicts/resolve
└─ POST   /api/branches/:projectId/branches/:branchId/set-default

ISSUE ENDPOINTS (8)
├─ POST   /api/issues/:projectId/issues
├─ GET    /api/issues/:projectId/issues (with filters)
├─ GET    /api/issues/:projectId/issues/:issueId
├─ PUT    /api/issues/:projectId/issues/:issueId
├─ POST   /api/issues/:projectId/issues/:issueId/comments
├─ POST   /api/issues/:projectId/issues/:issueId/commits
├─ DELETE /api/issues/:projectId/issues/:issueId
└─ GET    /api/issues/:projectId/issues-stats

RELEASE ENDPOINTS (10)
├─ POST   /api/releases/:projectId/releases
├─ GET    /api/releases/:projectId/releases
├─ GET    /api/releases/:projectId/releases/:releaseId
├─ PUT    /api/releases/:projectId/releases/:releaseId
├─ POST   /api/releases/:projectId/releases/:releaseId/publish
├─ POST   /api/releases/:projectId/releases/:releaseId/deprecate
├─ POST   /api/releases/:projectId/releases/:releaseId/artifacts
├─ POST   /api/releases/:projectId/releases/:releaseId/commits
├─ DELETE /api/releases/:projectId/releases/:releaseId
└─ GET    /api/releases/:projectId/releases/changelog

WEBHOOK ENDPOINTS (8)
├─ POST   /api/webhooks/:projectId/webhooks
├─ GET    /api/webhooks/:projectId/webhooks
├─ GET    /api/webhooks/:projectId/webhooks/:webhookId
├─ PUT    /api/webhooks/:projectId/webhooks/:webhookId
├─ POST   /api/webhooks/:projectId/webhooks/:webhookId/test
├─ DELETE /api/webhooks/:projectId/webhooks/:webhookId
├─ GET    /api/webhooks/:projectId/webhooks/:webhookId/deliveries
└─ POST   /api/webhooks/:projectId/webhooks/:webhookId/deliveries/:index/redeliver

TOTAL: 35 API Endpoints (all authenticated)
```

---

## 🎯 REQUEST/RESPONSE FLOW

```
REQUEST (Frontend → Backend)
├─ Headers:
│  ├─ Authorization: Bearer JWT_TOKEN
│  ├─ Content-Type: application/json
│  └─ x-user-name: Optional username
├─ Body: JSON data (for POST/PUT)
└─ URL: /api/{feature}/{projectId}/{resource}

                    ▼

BACKEND PROCESSING
├─ 1. Middleware: Validate JWT
├─ 2. Middleware: Extract userId
├─ 3. Route: Match endpoint
├─ 4. Controller: Business logic
├─ 5. Model: Database operation
├─ 6. Event: Broadcast via Socket.io
└─ 7. Response: Send to client

                    ▼

RESPONSE (Backend → Frontend)
├─ Status Code: 200/201/400/403/404/500
├─ Headers:
│  └─ Content-Type: application/json
└─ Body:
   ├─ message: String
   ├─ data: Object or Array
   └─ error: String (if error)

                    ▼

REAL-TIME UPDATE (Optional)
├─ Socket.io event emitted
├─ All connected clients receive update
└─ Frontend components refresh state
```

