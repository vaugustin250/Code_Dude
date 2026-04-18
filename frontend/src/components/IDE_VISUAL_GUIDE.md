# CodeBuddy IDE - Visual Guide

## 🎨 Layout Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 💻 IDE Workspace  [Live]  📄 filename.py          👥 5 online           │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌─────────────────┐  ┌──────────────────────────────────┐ ┌──────────┐│
│  │ 📁 FILES        │  │ 🔤 Language: Python      [Run ▶] │ │ 👤 Team ││
│  ├─────────────────┤  │ ┌──────────────────────────────┐ │ ├──────────┤│
│  │📜 main.py       │  │ │  Python Code               │ │ │Presence │
│  │  (selected)     │  │ │  [Line numbers]            │ │ │──────────│
│  │                 │  │ │  └─ Full syntax highlight  │ │ │👤 John  │
│  │📜 utils.py      │  │ │  └─ Real-time formatting  │ │ │  @line5  │
│  │                 │  │ │  └─ Auto-completion       │ │ │  Editing │
│  │📜 config.json   │  │ │                            │ │ │          │
│  │                 │  │ │                            │ │ │👤 Jane  │
│  │                 │  │ └──────────────────────────────┘ │ │  @line12 │
│  │ [3 files]       │  │ Output Panel               │ │ │  Viewing │
│  │                 │  │ ┌──────────────────────────────┐ │ ├──────────┤│
│  │ ✏️ Upload new   │  │ │ ✅ Output:                 │ │ │ Recent   │
│  │ 🗑️ Delete file  │  │ │ Hello, World!              │ │ │ Activity │
│  │                 │  │ │ Process completed in 0.5s  │ │ │──────────││
│  │                 │  │ └──────────────────────────────┘ │ │⚡ John  │
│  │                 │  │                                  │ │ ran Python│
│  └─────────────────┘  └──────────────────────────────────┘ │ code ✅  │
│                                                                          │
│                        ◀ Resize Divider ▶                               │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│ 📄 main.py  |  🔤 Python  |  👥 5 online            [Status Bar]        │
└─────────────────────────────────────────────────────────────────────────┘
```

## 🔄 Data Flow

```
User Types Code
      ↓
 CodeEditor
      ↓
notifyCodeChange() → WebSocket
      ↓
Backend (collaboration.js)
      ↓
Broadcast to all users
      ↓
Other clients receive 'code-updated' event
      ↓
Update local code state
      ↓
Update Monaco Editor
```

## 🎯 Component Responsibilities

### FileTree (Left Sidebar)
- ✅ Display project files
- ✅ Upload new files
- ✅ Delete files
- ✅ Select file to edit
- ✅ Show file icons by type
- ✅ Count total files

### EditorPanel (Center)
- ✅ Monaco code editor
- ✅ Language selection
- ✅ Code execution
- ✅ Output display
- ✅ Error handling
- ✅ Download code
- ✅ Real-time sync integration

### TeamPresence (Right Sidebar)
- ✅ Show online members
- ✅ Show who's editing what
- ✅ Activity timeline
- ✅ Execution notifications
- ✅ Tab switching (Team/Activity)

### IDEWorkspace (Container)
- ✅ Orchestrate all components
- ✅ State management
- ✅ Real-time collaboration
- ✅ Resizable panels
- ✅ Status bar
- ✅ Error handling

## 🌟 Key Interactions

### Scenario 1: Student A and B on same project

```
Student A                        Student B
├─ Opens main.py                │
├─ Types code                   │
└─ Sends code-change event ────→ Backend
                                 ├─ Broadcasts update
                                 └─→ Student B receives
                                    └─ Editor updates live ✨
```

### Scenario 2: Code Execution

```
Student A clicks "Run"
├─ notifyCodeExecution()
├─ Send to backend → Judge0 API
├─ Get result
├─ shareExecutionResult()
└─ Broadcast to team ──→ Student B sees "John ran code ⚡"
                         └─ Sees output in activity feed
```

### Scenario 3: File Upload

```
Student A uploads "helpers.py"
├─ FileTree → Upload file
├─ Backend saves file
├─ Refresh file list
└─ Broadcast update ──→ Student B sees new file instantly ✨
```

## 🎨 Visual States

### File Selection
```
Unselected:  text-gray-300 hover:bg-gray-800
Selected:    bg-blue-600 text-white
```

### Team Member Status
```
Editing:     ✏️ Edit icon
Viewing:     👁️ Eye icon
Executing:   ⚡ Running badge
Online:      🟢 Green pulsing dot
```

### Code Execution
```
Running:     "Running..." button state + spinner
Success:     ✅ Green text + output displayed
Error:       ❌ Red text + error message
```

## 🔌 WebSocket Events

### From Client → Server
- `join-project`: Student joins workspace
- `code-change`: Code edit broadcasted
- `cursor-move`: Cursor position update
- `open-file`: File opened
- `close-file`: File closed
- `execute-code`: Code execution started
- `execution-result`: Share execution result

### From Server → Client
- `user-joined`: New teammate joined
- `user-left`: Teammate disconnected
- `code-updated`: Incoming code changes
- `cursor-moved`: Teammate's cursor position
- `file-opened`: Teammate opened file
- `file-closed`: Teammate closed file
- `code-executing`: Teammate running code
- `shared-output`: Teammate's output result

## 📊 Performance Optimizations

1. **Lazy Loading**: Files loaded on-demand
2. **Debounced Updates**: Code changes throttled
3. **Minimap Disabled**: Reduced rendering
4. **Virtual Scrolling**: Large file handling
5. **Event Deduplication**: Prevent duplicate broadcasts

## 🚀 Next Steps

1. ✅ Test IDE with 2+ users
2. ✅ Verify WebSocket connections
3. ✅ Test file upload/download
4. ✅ Test code execution
5. ✅ Check real-time sync
6. ⏭️ Add live cursor positions
7. ⏭️ Add code diff viewer
8. ⏭️ Add terminal/console

## 🎓 Student Use Cases

### Case 1: Group Project
```
Team of 3 students collaborating on Python project
- All see same files
- Each can edit simultaneously
- Real-time sync keeps everyone updated
- Can see who's editing what
- Can run code and share results
```

### Case 2: Pair Programming
```
Student A (driver) + Student B (navigator)
- A types code while B watches
- B can see A's cursor
- Can switch roles anytime
- Both can run tests
```

### Case 3: Code Review
```
Student A wrote code
Student B reviews in IDE
- Can comment on specific lines (future)
- Can suggest changes (future)
- Run tests to verify changes
```

---

**CodeBuddy IDE: Making collaborative coding simple for students! 🎓💻**
