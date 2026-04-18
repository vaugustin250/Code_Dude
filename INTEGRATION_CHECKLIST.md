# 📋 CodeBuddy - Integration Checklist

**Complete step-by-step guide to integrate all new features**

---

## ✅ BACKEND INTEGRATION

### Step 1: Update `backend/server.js`

```javascript
// Add at top with other imports
const reviewRoutes = require('./routes/reviewRoutes');
const envRoutes = require('./routes/envRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

const { updateCursorPosition, getFileCursors } = require('./utils/cursorManager');
const { startTyping, getTypingUsersInFile } = require('./utils/typingIndicators');
const { generateDiff, detectConflicts } = require('./utils/diffGenerator');
const { lintCode, formatCode } = require('./utils/linter');
const { runTests } = require('./utils/testRunner');

// Add with other app.use() calls
app.use('/api/reviews', reviewRoutes);
app.use('/api/env', envRoutes);
app.use('/api/analytics', analyticsRoutes);
```

### Step 2: Update `backend/utils/collaboration.js`

Replace the `setupCollaboration` function with new version including:
- Cursor position events
- Typing indicators
- Diff generation
- Code linting

### Step 3: Update `backend/package.json`

Ensure dependencies:
```json
{
  "dependencies": {
    "mongoose": "^7.0.0",
    "express": "^4.18.0",
    "socket.io": "^4.5.0",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.0",
    "axios": "^1.3.0",
    "dotenv": "^16.0.3"
  }
}
```

### Step 4: Update `.env` file

Add new variables:
```
ENCRYPTION_KEY=your-encryption-key
JUDGE0_API_KEY=your-judge0-key
DEEPSEEK_API_KEY=your-deepseek-key
NODE_ENV=development
```

### Step 5: Test Backend

```bash
cd backend
npm install
npm start

# Should start on http://localhost:8080
# Check logs for any errors
```

---

## ✅ FRONTEND INTEGRATION

### Step 1: Update `frontend/src/main.jsx`

```jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { ThemeProvider } from './context/ThemeContext'
import { NotificationProvider } from './context/NotificationContext'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <NotificationProvider>
        <App />
      </NotificationProvider>
    </ThemeProvider>
  </React.StrictMode>,
)
```

### Step 2: Update `frontend/src/App.jsx`

```jsx
import { useState } from 'react'
import CommandPalette from './components/CommandPalette'
import KeyboardShortcutsModal from './components/KeyboardShortcutsModal'
import ThemeToggle from './components/ThemeToggle'
import { useKeyboardShortcuts } from './utils/keyboardShortcuts'

function App() {
  const [showCommands, setShowCommands] = useState(false)
  const [showShortcuts, setShowShortcuts] = useState(false)

  // Register global shortcuts
  useKeyboardShortcuts({
    'open-command-palette': () => setShowCommands(true),
    'toggle-dark-mode': () => {
      // Toggle dark mode
    }
  })

  // Ctrl+Shift+P to open command palette
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'P') {
        e.preventDefault()
        setShowCommands(true)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleCommand = (commandId) => {
    console.log('Executing:', commandId)
    // Handle each command
    switch(commandId) {
      case 'execute-code':
        // Run code
        break
      case 'format-code':
        // Format
        break
      // ... more commands
    }
  }

  return (
    <div>
      <ThemeToggle />
      <CommandPalette 
        isOpen={showCommands}
        onClose={() => setShowCommands(false)}
        onCommand={handleCommand}
      />
      <KeyboardShortcutsModal
        isOpen={showShortcuts}
        onClose={() => setShowShortcuts(false)}
      />
      {/* Rest of app */}
    </div>
  )
}
```

### Step 3: Update `frontend/tailwind.config.js`

Add dark mode:
```javascript
module.exports = {
  darkMode: 'class',
  theme: {
    extend: {}
  }
}
```

### Step 4: Test Frontend

```bash
cd frontend
npm install
npm run dev

# Should start on http://localhost:5173
```

---

## ✅ DATABASE MIGRATION

### Step 1: Create New Collections

MongoDB will auto-create, but verify:
```bash
# Connect to MongoDB
mongo mongodb://localhost:27017/codebuddy

# Check collections
show collections

# Should include:
# - users
# - projects
# - messages
# - commits
# - codefiles
# - folders
# - invitations
# - activities
# - codereviews (NEW)
# - envvariables (NEW)
# - projectanalytics (NEW)
```

### Step 2: Add Indexes

```bash
# Connect to MongoDB
mongo mongodb://localhost:27017/codebuddy

# Create indexes
db.codereviews.createIndex({ projectId: 1, status: 1 })
db.codereviews.createIndex({ "author.userId": 1 })
db.envvariables.createIndex({ projectId: 1 })
db.projectanalytics.createIndex({ projectId: 1 })
db.projectanalytics.createIndex({ "teamMetrics.contributorStats.userId": 1 })
```

---

## ✅ DOCKER SETUP

### Step 1: Build Images

```bash
docker-compose build

# Should show:
# Building backend
# Building frontend
# Building mongodb
# Building redis (optional)
```

### Step 2: Start Services

```bash
docker-compose up -d

# Should show all 4 services running
docker-compose ps
```

### Step 3: Verify Services

```bash
# Check backend
curl http://localhost:8080

# Check frontend
curl http://localhost:3000

# Check MongoDB
docker-compose logs mongodb

# Check Redis (if enabled)
docker-compose logs redis
```

### Step 4: View Logs

```bash
# All logs
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
```

---

## ✅ FEATURE TESTING

### Test Dark Mode
```
1. Click theme toggle button
2. Verify background turns dark
3. Verify text is readable
4. Refresh page - theme persists ✓
```

### Test Command Palette
```
1. Press Ctrl+Shift+P
2. Type "format"
3. See "Format Code" result
4. Press Enter
5. Verify code formatted ✓
```

### Test Keyboard Shortcuts
```
1. Press Ctrl+S - should save
2. Press Ctrl+Enter - should run code
3. Press Ctrl+Shift+D - should toggle dark mode
4. Press Ctrl+Shift+P - should open command palette ✓
```

### Test Notifications
```
1. Trigger a notification-generating action
2. Toast appears in bottom-right
3. Shows correct icon & message
4. Auto-dismisses after 4 seconds ✓
```

### Test Code Review
```
1. Create a new project
2. Go to "Pull Requests"
3. Click "Create Review"
4. Add code changes
5. Select reviewers
6. Submit review
7. Reviewer receives notification ✓
```

### Test Environment Variables
```
1. Project → Settings → Environment
2. Add variable: DATABASE_URL
3. Select "production" environment
4. Mark as secret
5. Click export
6. Download .env file ✓
```

### Test Analytics
```
1. Project → Analytics
2. See code metrics
3. See team leaderboard
4. See activity timeline
5. Click export ✓
```

### Test Test Runner
```
1. Create test file: sum.test.js
2. Write Jest test
3. Click "Run Tests"
4. See test results ✓
```

---

## ✅ PERFORMANCE CHECKLIST

- [ ] Database queries optimized
- [ ] Indexes created
- [ ] Caching enabled (Redis)
- [ ] Images compressed
- [ ] Code minified
- [ ] Lazy loading active
- [ ] GZIP compression on
- [ ] CDN ready

---

## ✅ SECURITY CHECKLIST

- [ ] JWT tokens valid
- [ ] Passwords hashed
- [ ] CORS configured
- [ ] Input validated
- [ ] SQL injection prevented
- [ ] XSS protection active
- [ ] HTTPS ready
- [ ] Secrets encrypted
- [ ] Audit logging on

---

## ✅ DEPLOYMENT CHECKLIST

### Pre-deployment
- [ ] All features tested locally
- [ ] Docker build successful
- [ ] No console errors
- [ ] Env variables set
- [ ] Database migrated
- [ ] All tests passing

### Staging
- [ ] Deploy to staging
- [ ] Run smoke tests
- [ ] Load testing
- [ ] Security scan
- [ ] Performance check

### Production
- [ ] Backup database
- [ ] Deploy containers
- [ ] Monitor services
- [ ] Check logs
- [ ] Verify endpoints

---

## ✅ TROUBLESHOOTING

### Backend not starting
```bash
# Check logs
docker-compose logs backend

# Verify environment
cat .env

# Test database connection
docker-compose logs mongodb

# Restart
docker-compose restart backend
```

### Frontend not loading
```bash
# Check logs
docker-compose logs frontend

# Clear cache
Ctrl+Shift+R (hard refresh)

# Check API connection
Open browser console (F12)
```

### Database connection error
```bash
# Check MongoDB
docker-compose logs mongodb

# Verify URI
echo $MONGODB_URI

# Reset database
docker-compose down -v
docker-compose up -d mongodb
```

### WebSocket not connecting
```bash
# Check Socket.io
Open browser console
Look for Socket.io messages

# Verify backend running
curl http://localhost:8080

# Check firewall
sudo ufw status
```

---

## ✅ FINAL VERIFICATION

Run this checklist before going live:

- [ ] **Backend API**: All 35+ endpoints working
- [ ] **Real-time**: WebSocket events firing
- [ ] **Features**: All 34 features tested
- [ ] **Database**: All models present
- [ ] **Security**: RBAC enforced
- [ ] **Docker**: All containers running
- [ ] **Performance**: Page load < 2s
- [ ] **Docs**: All documentation current
- [ ] **Error Handling**: No uncaught errors
- [ ] **Logging**: Audit logs working

---

## 🎉 INTEGRATION COMPLETE!

Once you've completed this checklist:

1. ✅ Review `FINAL_SUMMARY.md`
2. ✅ Read `QUICK_START.md`
3. ✅ Share with team
4. ✅ Start collaborating!

**Your CodeBuddy IDE is production-ready!** 🚀
