# CodeBuddy - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Prerequisites
- Node.js 16 or higher
- npm or yarn
- MongoDB Atlas account (free)
- DeepSeek API key

### Step 1: Clone & Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend (in another terminal)
cd frontend
npm install
```

### Step 2: Setup Database

1. Go to https://mongodb.com/cloud/atlas
2. Create free cluster
3. Create database user
4. Get connection string
5. Add to backend/.env: `MONGODB_URI=...`

### Step 3: Get API Key

1. Visit https://www.deepseek.com
2. Get API key
3. Add to backend/.env: `DEEPSEEK_API_KEY=...`

### Step 4: Configure Environment

**Backend** - Create `backend/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
DEEPSEEK_API_KEY=your_api_key
DEEPSEEK_API_URL=https://api.deepseek.com/chat/completions
FRONTEND_URL=http://localhost:5173
```

**Frontend** - Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

### Step 5: Run Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Step 6: Access Application

- Open browser: http://localhost:5173
- Sign up for account
- Create a project
- Start chatting with CodeBuddy!

## 📝 First Test

1. **Create Account**
   - Email: test@example.com
   - Password: password123

2. **Create Project**
   - Click "New Project"
   - Name: "Learn Python"
   - Language: Python

3. **Chat with AI**
   - Ask: "How do I create a list in Python?"
   - Get instant answer!

## 🐛 Common Issues

**Backend won't start:**
- Check port 5000 is available
- Verify Node.js installed: `node --version`

**Can't connect to MongoDB:**
- Verify connection string
- Check IP whitelist in MongoDB Atlas
- Test connection: `mongosh "mongodb+srv://..."`

**API not responding:**
- Check backend is running
- Verify FRONTEND_URL matches browser URL
- Check CORS isn't blocking requests

**No AI response:**
- Verify DeepSeek API key is valid
- Check API rate limits
- Verify API endpoint URL

## 📚 Next Steps

1. Read [README.md](./README.md) for full documentation
2. Check [API.md](./API.md) for API endpoints
3. See [DEPLOYMENT.md](./DEPLOYMENT.md) for production setup
4. Review [DEVELOPMENT.md](./DEVELOPMENT.md) for dev guide

## 🚀 Deploy to Production

1. **Backend** → Render.com (free tier)
2. **Frontend** → Vercel (free tier)
3. See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed steps

## 💡 Tips

- Use dark mode for better experience
- Create separate projects for different topics
- Share feedback and report bugs!

## 🆘 Need Help?

- Check logs: Backend terminal or Render dashboard
- Review error messages in browser console
- Check API endpoint: curl http://localhost:5000/health

Happy coding! 🎉
