# 🎯 ACTIVITY LOGGING - COMPLETE FLOW DIAGRAM

## 1. REAL-TIME FLOW (During Active Session)

```
┌────────────────────────────────────────────────────────────────────┐
│                     TEAM MEMBER A                                  │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │  Frontend: Makes a code change                              │ │
│  │  Click: Commit Button                                       │ │
│  │  Input: "Fix dark mode bug"                                 │ │
│  └──────────────────────────────────────────────────────────────┘ │
└─────────────────────┬──────────────────────────────────────────────┘
                      │ Socket.io Event
                      │ 'code-committed'
                      ▼
┌────────────────────────────────────────────────────────────────────┐
│                     BACKEND SERVER                                 │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │  collaboration.js                                            │ │
│  │  ├─ Receives 'code-committed' event                         │ │
│  │  ├─ Extracts: projectId, userId, userName, message, etc.  │ │
│  │  └─ Calls: saveActivityToDatabase()                        │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                      │                                              │
│                      │ Branches into 2 paths                        │
│          ┌───────────┴───────────┐                                 │
│          ▼                       ▼                                  │
│  ┌────────────────────┐  ┌───────────────────────┐               │
│  │ Path 1: MongoDB    │  │ Path 2: Broadcast    │               │
│  │                    │  │                       │               │
│  │ Activity.logActivity()  io.to(room).emit()      │               │
│  │ ├─ Save to Activity │  │ Sends to all team    │               │
│  │ │  collection       │  │ in same project      │               │
│  │ └─ Type: CODE_COMMITTED                      │               │
│  └────────────────────┘  └───────────────────────┘               │
│          │                       │                                 │
│          ▼                       ▼                                 │
│  ┌────────────────────┐  ┌───────────────────────┐               │
│  │ MongoDB stores:    │  │ Socket.io broadcasts │               │
│  │ {                  │  │ to all in 'project'  │               │
│  │  projectId: "123"  │  │ room                  │               │
│  │  userId: "user1"   │  │                       │               │
│  │  userName: "Sarah" │  │ → TEAM MEMBER A       │               │
│  │  actionType:       │  │ → TEAM MEMBER B       │               │
│  │    "CODE_COMMITTED"│  │ → TEAM MEMBER C       │               │
│  │  description:      │  │                       │               │
│  │    "Fix dark..."   │  │                       │               │
│  │  createdAt: now    │  │                       │               │
│  │ }                  │  │                       │               │
│  └────────────────────┘  └───────────────────────┘               │
└────────────────────────────────────────────────────────────────────┘
       ▲                             ▲
       │ Persisted FOREVER           │ Receive real-time
       │                             │
       │                    ┌────────┴─────────┬──────────────────┐
       │                    │                  │                  │
       ▼                    ▼                  ▼                  ▼
┌──────────────┐  ┌────────────────┐  ┌────────────────┐  ┌─────────────┐
│  MongoDB     │  │ TEAM MEMBER A  │  │ TEAM MEMBER B  │  │ TEAM MEMBER C
│  Activity    │  │  (who created) │  │ (viewing live) │  │ (viewing live
│  Collection  │  │                │  │                │  │
│  [stored]    │  │ ActivityFeed   │  │ ActivityFeed   │  │ ActivityFeed
│              │  │ updates instantly  │ updates instantly  updates
└──────────────┘  └────────────────┘  └────────────────┘  └─────────────┘
```

---

## 2. PAGE RELOAD FLOW (PERSISTENCE)

```
┌────────────────────────────────────────────────────────────────────┐
│                        USER RELOADS PAGE                           │
│                   (Ctrl+R or F5 or Navigate)                       │
└────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌────────────────────────────────────────────────────────────────────┐
│                     FRONTEND LOADS                                 │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │  ActivityFeed.jsx component mounts                           │ │
│  │  useEffect() hook fires                                     │ │
│  └──────────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌────────────────────────────────────────────────────────────────────┐
│                      API CALL                                      │
│  GET /api/project/PROJECT_ID/activities/recent                    │
│  Headers: Authorization: Bearer TOKEN                             │
└────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌────────────────────────────────────────────────────────────────────┐
│                     BACKEND API                                    │
│  server.js route handler receives request                         │
│  ├─ Checks authentication (JWT)                                  │
│  ├─ Queries MongoDB Activity collection                          │
│  │  db.activities.find({ projectId: "..." })                     │
│  │             .sort({ createdAt: -1 })                          │
│  │             .limit(20)                                        │
│  └─ Returns activities array                                      │
└────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌────────────────────────────────────────────────────────────────────┐
│                     MONGODB QUERY                                  │
│                                                                    │
│  activities collection:                                           │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ Document 1: {actionType: CODE_COMMITTED, time: 5min ago}  │  │
│  │ Document 2: {actionType: FILE_CREATED, time: 2h ago}      │  │
│  │ Document 3: {actionType: USER_JOINED, time: 1d ago}       │  │
│  │ ...                                                         │  │
│  └────────────────────────────────────────────────────────────┘  │
│                              │                                    │
│                              ▼                                    │
│  ✅ DATA PERSISTED IN DATABASE!                                   │
│  (Not in memory, not lost on reload)                             │
└────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌────────────────────────────────────────────────────────────────────┐
│                   API RESPONSE (JSON)                              │
│  {                                                                 │
│    activities: [                                                  │
│      {                                                            │
│        _id: ObjectId(...),                                        │
│        userName: "Sarah",                                         │
│        actionType: "CODE_COMMITTED",                              │
│        description: "Committed: Fix dark mode",                   │
│        createdAt: "2025-12-06T10:30:00Z",                         │
│        ...                                                        │
│      },                                                           │
│      ...                                                          │
│    ]                                                              │
│  }                                                                │
└────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌────────────────────────────────────────────────────────────────────┐
│                   FRONTEND DISPLAYS                                │
│  ActivityFeed.jsx renders the data:                               │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │ 📋 Activity Timeline                                         │ │
│  ├──────────────────────────────────────────────────────────────┤ │
│  │ 📦 Sarah - Committed: "Fix dark mode"                        │ │
│  │    2h ago                                                    │ │
│  │                                                              │ │
│  │ 📄 Mike - Created file utils/helpers.js                      │ │
│  │    1d ago                                                    │ │
│  │                                                              │ │
│  │ 👤 Lisa - Joined the project                                │ │
│  │    3d ago                                                    │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                                                                    │
│  ✅ ALL ACTIVITIES VISIBLE AFTER RELOAD!                         │
└────────────────────────────────────────────────────────────────────┘
```

---

## 3. TEAM VISIBILITY FLOW

```
┌────────────────────────────────────────────────────────────────────┐
│                      Project Created                               │
│                      projectId: "123abc"                           │
└────────────────────────────────────────────────────────────────────┘
                              │
                ┌─────────────┼─────────────┐
                │             │             │
                ▼             ▼             ▼
            ┌────────┐   ┌────────┐   ┌────────┐
            │ Sarah  │   │  Mike  │   │  Lisa  │
            │(Owner) │   │(Editor)│   │(Viewer)│
            └────────┘   └────────┘   └────────┘
                │             │             │
                └─────────────┼─────────────┘
                              │
                    All members can see:
                              │
          ┌───────────────────┼───────────────────┐
          │                   │                   │
          ▼                   ▼                   ▼
      Sarah's          Mike's              Lisa's
      Activities       Activities          Activities
      (12)            (8)                  (5)
          │                   │                   │
          └───────────────────┼───────────────────┘
                              │
                    All Stored in Activity Collection
                              │
                    ┌─────────────────────┐
                    │   MONGODB           │
                    │  Activity Coll.     │
                    │  ┌───────────────┐  │
                    │  │ 12 Sarah docs │  │
                    │  │  8 Mike docs  │  │
                    │  │  5 Lisa docs  │  │
                    │  │ = 25 total    │  │
                    │  └───────────────┘  │
                    └─────────────────────┘
                              │
            ┌─────────────────┼─────────────────┐
            │                 │                 │
            ▼                 ▼                 ▼
        Sarah          Mike            Lisa
      (after          (after          (after
      logout/         logout/         logout/
      reload)         reload)         reload)
            │                 │                 │
            └─────────────────┼─────────────────┘
                              │
                ✅ ALL CAN SEE SAME 25 ACTIVITIES!
```

---

## 4. DATA STORAGE LAYERS

```
┌──────────────────────────────────────────────────────────────────┐
│                    THREE STORAGE LAYERS                          │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  LAYER 1: MEMORY (RAM) - Active Session Only                    │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ activeProjects Map:                                        │ │
│  │ {                                                          │ │
│  │   "project-123": {                                         │ │
│  │     users: [...],                                          │ │
│  │     activity: [...]  ← Real-time only                      │ │
│  │   }                                                        │ │
│  │ }                                                          │ │
│  │                                                            │ │
│  │ ⚠️ LOST if: Server restarts, connection drops              │ │
│  │ ✅ USE FOR: Real-time broadcasting                        │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  LAYER 2: PROJECT.ACTIVITIES - Backup Storage                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ Project Schema:                                            │ │
│  │ {                                                          │ │
│  │   _id: ObjectId(...),                                      │ │
│  │   name: "My Project",                                      │ │
│  │   activities: [                                            │ │
│  │     {...},                                                 │ │
│  │     {...}                                                  │ │
│  │   ]                                                        │ │
│  │ }                                                          │ │
│  │                                                            │ │
│  │ ⚠️ LIMIT: Can grow large, slows Project queries            │ │
│  │ ✅ USE FOR: Backward compatibility                        │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  LAYER 3: ACTIVITY COLLECTION - PERMANENT                      │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ activities collection (RECOMMENDED):                        │ │
│  │ [                                                          │ │
│  │   {                                                        │ │
│  │     _id: ObjectId(...),                                    │ │
│  │     projectId: ObjectId(...),                              │ │
│  │     userId: ObjectId(...),                                 │ │
│  │     userName: "Sarah",                                     │ │
│  │     actionType: "CODE_COMMITTED",                          │ │
│  │     description: "...",                                    │ │
│  │     details: {...},                                        │ │
│  │     createdAt: ISODate(...),                               │ │
│  │     __v: 0                                                 │ │
│  │   },                                                       │ │
│  │   {...},                                                   │ │
│  │   {...}                                                    │ │
│  │ ]                                                          │ │
│  │                                                            │ │
│  │ ✅ PERMANENT: Survives everything                         │ │
│  │ ✅ INDEXED: Fast queries                                  │ │
│  │ ✅ SEARCHABLE: Filter by any field                        │ │
│  │ ✅ SCALABLE: Handles 100K+ docs easily                    │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                  │
├──────────────────────────────────────────────────────────────────┤
│               RECOMMENDATION: USE LAYER 3                        │
│               (Activity Collection)                              │
│                                                                  │
│  Why:                                                           │
│  - Never deleted                                                │
│  - Always accessible                                            │
│  - Fast queries with indexes                                    │
│  - Can export/analyze                                           │
│  - Complete audit trail                                         │
└──────────────────────────────────────────────────────────────────┘
```

---

## 5. QUICK REFERENCE - WHEN ACTIVITIES ARE SAVED

```
ACTION TRIGGERS              WHO LOGS IT              WHERE SAVED
───────────────────────────────────────────────────────────────────

User Commits Code    →  commits.js route      →  Activity collection
                         (line: 50-60)            + Project.activities

User Joins Project   →  collaboration.js      →  Activity collection
                         (join-project)          + Project.activities

Code Executed        →  collaboration.js      →  Activity collection
                         (execution-result)     (future integration)

PR Created           →  codeReviewController  →  Activity collection
                         (createReview)

PR Approved          →  codeReviewController  →  Activity collection
                         (submitReview)

PR Merged            →  codeReviewController  →  Activity collection
                         (mergePullRequest)

Tests Run            →  testRunner.js         →  Activity collection
                         (runTests)

File Created         →  folderRoutes.js       →  Activity collection
                         (file upload)

Env Var Added        →  envController.js      →  Activity collection
                         (addEnvVariable)

Team Member Added    →  (Your invite logic)   →  Activity collection
```

---

## 6. PROBLEM → SOLUTION MAP

```
PROBLEM                          SOLUTION
──────────────────────────────   ──────────────────────────────

Page reload → Activities gone     Activity Model + MongoDB
                                  └─ Persists across reloads

Logout → Activities lost          Activity Collection
                                  └─ Not tied to session

Memory overflow                   Activity collection separate
                                  └─ Doesn't bloat Project doc

Team can't see history            All queries from same collection
                                  └─ Everyone sees same data

No audit trail                    Timestamp on each activity
                                  └─ Who did what when

Hard to search/filter             Indexed queries
                                  └─ Fast even with 100K docs

Can't export logs                 Export endpoint
                                  └─ CSV/JSON export built-in
```

---

**BOTTOM LINE:** Activities flow from real-time Socket.io events → saved to MongoDB → retrieved on page reload → displayed to team ✅
