# 🚀 CodeBuddy - QUICK START GUIDE

## Installation & Setup

### Prerequisites
- Node.js 18+
- MongoDB 7.0+
- Docker & Docker Compose (optional)

### Option 1: Local Development

#### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm start
# Server runs on http://localhost:8080
```

#### Frontend Setup
```bash
cd frontend
npm install
npm run dev
# App runs on http://localhost:5173
```

### Option 2: Docker (Recommended)

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

Access the app at `http://localhost:3000`

---

## 📋 NEW FEATURES - QUICK ACCESS

### 1. Enable Dark Mode
- Click theme toggle in navbar
- Or use keyboard shortcut: `Ctrl+Shift+D`
- Preference saved automatically

### 2. Open Command Palette
- Press: `Ctrl+Shift+P` (Windows) or `Cmd+Shift+P` (Mac)
- Type command name to search
- Press Enter to execute
- Arrow keys to navigate

### 3. View Keyboard Shortcuts
- Open Command Palette
- Search "shortcuts" or press `?`
- Browse all available shortcuts
- Supports Mac/Windows automatically

### 4. Create Code Review
```bash
# Navigate to project
1. Click "Pull Requests" tab
2. Click "Create Review"
3. Select code changes
4. Add reviewers
5. Submit for review
```

### 5. Manage Environment Variables
```bash
# Navigate to project settings
1. Click "Settings" → "Environment"
2. Add variables per environment (dev, staging, prod)
3. Mark secrets (encrypted)
4. Export/import .env files
```

### 6. View Project Analytics
```bash
# Navigate to project
1. Click "Analytics" tab
2. View code metrics, team stats, trends
3. Export reports
```

### 7. Run Tests
```bash
# In IDE
1. Open test file (*.test.js, test_*.py)
2. Click "Run Tests" or press Ctrl+Shift+T
3. View results in terminal
```

### 8. Lint & Format Code
```bash
# In Editor
1. Right-click code → "Lint Code"
2. Review issues
3. Click "Format" or press Alt+Shift+F
```

### 9. Execute Code
- Write code
- Press `Ctrl+Enter` or click Run button
- View output in console
- Share results with team in real-time

### 10. Real-time Collaboration
- Invite team members
- See who's online (green indicator)
- Watch live cursor positions
- See "X is typing" indicators
- Real-time activity feed

---

## 🔑 Essential Keyboard Shortcuts

| Action | Windows | Mac |
|--------|---------|-----|
| Save File | Ctrl+S | Cmd+S |
| Open File | Ctrl+O | Cmd+O |
| Run Code | Ctrl+Enter | Cmd+Enter |
| Commit | Ctrl+Shift+C | Cmd+Shift+C |
| Format Code | Alt+Shift+F | Option+Shift+F |
| Find | Ctrl+F | Cmd+F |
| Find & Replace | Ctrl+H | Cmd+H |
| Go to Line | Ctrl+G | Cmd+G |
| Toggle Dark Mode | Ctrl+Shift+D | Cmd+Shift+D |
| Command Palette | Ctrl+Shift+P | Cmd+Shift+P |

---

## 👥 Team Collaboration

### Invite Team Members
```bash
1. Click "Share" button
2. Enter email address
3. Select role:
   - Owner: Full control
   - Editor: Can edit code & commit
   - Reviewer: Can comment on reviews
   - Viewer: Read-only access
4. Send invitation
```

### Monitor Team Activity
- Open Activity Feed (right panel)
- See all team actions in real-time
- Filter by user or action type
- View timestamps and details

### Real-time Presence
- Green dot = team member online
- Shows current file being edited
- Shows cursor position
- View in "Team" tab

---

## 🧪 Testing Your Code

### JavaScript (Jest)
```javascript
// Create test file: sum.test.js
const sum = require('./sum');

describe('Math', () => {
  test('adds numbers', () => {
    expect(sum(1, 2)).toBe(3);
  });
});

// Run: npm test
// Or click Run Tests in IDE
```

### Python (Pytest)
```python
# Create test file: test_math.py
def add(a, b):
    return a + b

def test_add():
    assert add(1, 2) == 3

# Run: pytest test_math.py
```

### View Test Results
- Click "Run Tests" button
- Terminal shows results
- Activity feed shows test execution
- Share results with team

---

## 🔒 Project Settings

### Access Control
- Navigate to Settings
- Choose role for each team member
- Admin: Manage all settings
- Owner: Full project control
- Editor: Edit code & create commits
- Reviewer: Review code & comment
- Viewer: Read-only access

### Environment Variables
- Set API keys and secrets
- Separate by environment (dev, staging, prod)
- Auto-encrypted secrets
- Export for deployment

### Team Management
- Invite/remove members
- Change member roles
- View activity logs
- Set permissions

---

## 📊 Analytics Dashboard

View detailed project insights:

### Code Metrics
- Total lines of code
- Language distribution
- File count & types

### Team Metrics
- Contribution leaderboard
- Activity timeline
- Commits per user

### Activity Stats
- Most active day/hour
- Peak collaboration times
- Code change frequency

### Export Data
- Download reports
- Share with stakeholders
- Track progress

---

## 🐛 Troubleshooting

### Connection Issues
```bash
# Check backend is running
curl http://localhost:8080/health

# Check MongoDB
mongo mongodb://localhost:27017

# Restart services
docker-compose restart
```

### Environment Variables Not Working
```bash
1. Check .env file exists
2. Verify ENCRYPTION_KEY is set
3. Restart backend service
4. Re-import .env file
```

### Tests Not Running
```bash
1. Ensure test files exist (*.test.js, test_*.py)
2. Check test framework installed
3. View logs: docker-compose logs backend
```

### Dark Mode Not Working
```bash
1. Clear browser cache
2. Check localStorage: localStorage.getItem('theme-mode')
3. Force refresh: Ctrl+Shift+R
```

---

## 🚀 Deployment

### Deploy to Production
```bash
# Using Docker
docker-compose -f docker-compose.yml build
docker-compose -f docker-compose.yml up -d

# Scale backend
docker-compose up -d --scale backend=3

# Check status
docker-compose ps
```

### Environment Setup
```bash
# Create .env for production
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/codebuddy
JWT_SECRET=your-secret-key
JUDGE0_API_KEY=your-key
DEEPSEEK_API_KEY=your-key
```

---

## 📞 Support & Help

### Get Help
1. Open Command Palette (Ctrl+Shift+P)
2. Search "Help"
3. View tutorials & documentation

### Report Issues
1. Go to Settings → Support
2. Click "Report Bug"
3. Describe issue & attach logs

### View Logs
```bash
# Backend logs
docker-compose logs backend -f

# Frontend logs
Open browser console (F12)

# Database logs
docker-compose logs mongodb -f
```

---

## 🎓 Learning Resources

- **Documentation:** See `COMPLETE_FUNCTION_REFERENCE.md`
- **Features:** See `FEATURE_IMPLEMENTATION.md`
- **Deployment:** See `DEPLOYMENT.md`
- **Development:** See `DEVELOPMENT.md`

---

## ✨ Pro Tips

1. **Use Command Palette** for quick access to any feature
2. **Enable Dark Mode** for extended coding sessions
3. **Watch live cursors** to see where teammates are editing
4. **Create code reviews** before merging important changes
5. **Check analytics** to identify bottlenecks
6. **Use keyboard shortcuts** for faster workflow
7. **Set environment variables** per environment
8. **Run tests** before each commit

---

## 🎯 Next Steps

1. ✅ Setup local or Docker environment
2. ✅ Create your first project
3. ✅ Invite team members
4. ✅ Start coding collaboratively
5. ✅ Create code reviews
6. ✅ Run tests regularly
7. ✅ Monitor analytics
8. ✅ Deploy to production

---

**Happy coding! 🚀**

For detailed documentation, visit the `/docs` folder.
