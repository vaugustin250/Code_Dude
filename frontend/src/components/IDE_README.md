# CodeBuddy IDE Workspace

A professional, collaborative code editor built for students to work on projects together in real-time.

## 🎯 Features

### IDE Components

1. **FileTree Component** (`FileTree.jsx`)
   - Left sidebar file explorer
   - Upload new files with drag-and-drop
   - Quick file deletion
   - File type icons for visual identification
   - File statistics

2. **EditorPanel Component** (`EditorPanel.jsx`)
   - Monaco Editor integration
   - 12+ language support (JavaScript, Python, Java, C++, Go, Rust, PHP, Ruby, etc.)
   - Language switcher
   - Code execution (Run button)
   - Download code functionality
   - Real-time output display
   - Error handling

3. **TeamPresence Component** (`TeamPresence.jsx`)
   - Two-tab interface: Team & Activity
   - **Team Tab**: Shows online team members
     - Online status indicator (pulsing dot)
     - Current file being edited
     - Real-time status (Editing/Viewing)
     - Execution status (Running indicator)
   - **Activity Tab**: Shows recent activities
     - Code execution history
     - File edits
     - Timestamps
     - Success/failure indicators

4. **IDEWorkspace Component** (`IDEWorkspace.jsx`)
   - Main container orchestrating all components
   - Collapsible sidebars (toggle file tree and team panel)
   - Real-time collaboration integration
   - Status bar showing connection status and online members
   - Keyboard shortcuts support (future enhancement)

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────┐
│  IDEWorkspace (Main Container)                  │
├──────────┬──────────────────┬──────────────────┤
│          │                  │                  │
│ FileTree │  EditorPanel     │  TeamPresence   │
│          │                  │                  │
│ - List   │ - Monaco Editor  │ - Team Members  │
│ - Upload │ - Toolbar        │ - Activity Log  │
│ - Delete │ - Output Panel   │ - Indicators    │
│          │ - Execution      │                  │
│          │                  │                  │
└──────────┴──────────────────┴──────────────────┘
```

## 🚀 Usage

### In Dashboard.jsx

```jsx
import IDEWorkspace from '../components/IDEWorkspace';

// Use in your component
<IDEWorkspace
  projectId={projectId}
  userId={userId}
  userName={userName}
/>
```

### Real-Time Collaboration Features

The IDE integrates with the `useCollaboration` hook for:

- **Live Code Sync**: Changes are broadcast to all team members
- **Presence Tracking**: See who's online and what file they're editing
- **Execution Sharing**: Share code execution results with the team
- **Activity Feed**: Track all project activities in real-time
- **Cursor Positions**: See where other team members are typing (future enhancement)

## 📝 Supported Languages

| Language | Version | Status |
|----------|---------|--------|
| JavaScript | Node.js 18.15.0 | ✅ Full |
| Python | 3.11.2 | ✅ Full + Libraries |
| Java | 17.0.6 | ✅ Full |
| C++ | 10.2.0 | ✅ Full |
| C# | 10.0 | ✅ Full |
| Go | 1.20.1 | ✅ Full |
| Rust | 1.70.0 | ✅ Full |
| PHP | 8.2.3 | ✅ Full |
| Ruby | 3.2.1 | ✅ Full |
| JSON | - | ✅ Validation |
| HTML | - | ✅ Validation |
| CSS | - | ✅ Validation |

## 🔑 Key Features by Component

### FileTree
- Real-time file synchronization
- File upload progress indicator
- Hover actions (delete button)
- File count statistics
- Empty state handling

### EditorPanel
- Syntax highlighting for all languages
- Real-time code formatting
- Minimap disabled for performance
- Smart indentation
- Copy/Download functionality
- Persistent output display

### TeamPresence
- Live team member status
- Activity timeline
- Execution notifications
- Edit indicators
- Responsive tab switching

### IDEWorkspace
- Responsive layout with collapsible panels
- Resizable column dividers
- Status bar with metadata
- Connection status indicator
- Clean keyboard navigation

## 🔗 Integration Points

### Backend Integration
- File upload/download via `/chat/project/{projectId}/files`
- Code execution via `/compile/execute`
- Real-time sync via WebSocket events

### Frontend Integration
- Uses `useCollaboration` hook for real-time features
- Integrates with existing auth system
- Uses global `api` utility for requests

## 🎨 Styling

Uses Tailwind CSS with dark theme:
- Primary: Dark gray (`bg-gray-900`, `bg-gray-800`)
- Accent: Blue/Green for highlights
- Text: Light gray for readability
- Borders: Subtle gray dividers

## 📦 Dependencies

```json
{
  "@monaco-editor/react": "latest",
  "socket.io-client": "^4.x",
  "lucide-react": "latest",
  "tailwindcss": "latest"
}
```

## 🐛 Troubleshooting

**File not loading?**
- Check backend file upload is working
- Verify projectId is correct
- Check browser console for errors

**Real-time sync not working?**
- Verify WebSocket connection (check DevTools > Network > WS)
- Check backend `collaboration.js` is properly initialized
- Ensure `useCollaboration` hook is properly integrated

**Code won't execute?**
- Check supported language
- Verify Judge0 API key is configured
- Check code for syntax errors
- Review output panel for error messages

## 🚀 Future Enhancements

- [ ] Live cursor positions for all team members
- [ ] Code diff viewer for file changes
- [ ] Breakpoint debugging
- [ ] Terminal output for long-running processes
- [ ] Code search and replace
- [ ] Version history with rollback
- [ ] Dark/Light theme toggle
- [ ] Keyboard shortcuts reference
- [ ] Git integration
- [ ] Code minimap

## 📚 Component Props Reference

### IDEWorkspace
```typescript
interface IDEWorkspaceProps {
  projectId: string;      // Project identifier
  userId: string;         // Current user ID
  userName: string;       // Current user display name
}
```

### FileTree
```typescript
interface FileTreeProps {
  projectId: string;
  onFileSelect: (file: File) => void;
  selectedFile?: File;
  onUpload?: () => void;
  onDelete?: () => void;
}
```

### EditorPanel
```typescript
interface EditorPanelProps {
  language: string;
  code: string;
  onCodeChange: (code: string) => void;
  onRun: () => void;
  onLanguageChange: (lang: string) => void;
  loading: boolean;
  output: string;
  error: string;
  fileName?: string;
}
```

### TeamPresence
```typescript
interface TeamPresenceProps {
  teamPresence: Array<{
    userId: string;
    userName: string;
    currentFile?: string;
    isEditing: boolean;
  }>;
  activityFeed: Activity[];
  executingUsers?: string[];
}
```

## 📄 License

Part of CodeBuddy - Collaborative Code Editor for Students
