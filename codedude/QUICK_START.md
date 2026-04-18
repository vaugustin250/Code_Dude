# 🚀 CodeBuddy - Quick Start Guide

Get the AI coding assistant running in 5 minutes!

## Prerequisites

- Node.js 16+ installed
- MongoDB Atlas free account
- DeepSeek API key
- Git

## Step 1: Clone/Download Project

```bash
cd codedude
```

## Step 2: Backend Setup (2 minutes)

```bash
# Navigate to backend
cd codedude-backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your credentials:
# - MONGODB_URI: Your MongoDB connection string
# - JWT_SECRET: Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# - DEEPSEEK_API_KEY: Your DeepSeek API key

# Start backend
npm run dev
```

✅ Backend running on `http://localhost:5000`

## Step 3: Frontend Setup (2 minutes)

```bash
# In a new terminal, navigate to frontend
cd codedude-frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Start frontend
npm run dev
```

✅ Frontend running on `http://localhost:5173`

## Step 4: Test the Application

1. Open browser to `http://localhost:5173`
2. Click "Sign Up"
3. Create a test account
4. Create a new project
5. Start chatting with AI!

## Quick Commands Reference

### Backend
```bash
cd codedude-backend

npm run dev      # Development mode
npm start        # Production mode
```

### Frontend
```bash
cd codedude-frontend

npm run dev      # Development mode
npm run build    # Create production build
npm run preview  # Preview production build
```

## Test Credentials (After Setup)

After creating a user, you can use those credentials to login:
- Email: your-email@example.com
- Password: your-password

## Troubleshooting

### Backend won't start
```bash
# Check if port 5000 is in use
netstat -ano | findstr :5000

# Kill the process
taskkill /PID <PID> /F

# Try again
npm run dev
```

### Frontend won't connect to backend
- Check backend is running
- Verify `.env` has correct API URL
- Check browser console for errors

### MongoDB connection error
- Verify connection string in `.env`
- Check username/password encoding
- Ensure IP is whitelisted in MongoDB Atlas
- Test with MongoDB Compass

### DeepSeek API not working
- Verify API key is correct
- Check API endpoint URL
- Ensure you have API credits

## Next Steps

1. 📖 Read the full [README.md](./README.md)
2. 🏗️ Understand the [Architecture](./ARCHITECTURE.md)
3. 📋 Check [Backend Setup Guide](./BACKEND_SETUP.md)
4. 🎨 Check [Frontend Setup Guide](./FRONTEND_SETUP.md)
5. 🌐 Deploy with [Deployment Guide](./DEPLOYMENT.md)
6. 📚 Reference [API Documentation](./API_REFERENCE.md)

## Project Structure

```
codedude/
├── codedude-backend/     # Node.js + Express backend
├── codedude-frontend/    # React + Vite frontend
├── README.md             # Full documentation
├── QUICK_START.md        # This file
├── BACKEND_SETUP.md      # Backend setup details
├── FRONTEND_SETUP.md     # Frontend setup details
├── DEPLOYMENT.md         # Deployment guide
├── API_REFERENCE.md      # API documentation
└── ARCHITECTURE.md       # System architecture
```

## Features You Can Try

### 1. Chat with AI
- Ask coding questions
- Get code explanations
- Debug your code
- Get project guidance

### 2. Project Management
- Create multiple projects
- Organize by language
- Save chat history
- Add notes

### 3. Code Highlighting
- Copy code snippets
- Download code files
- Syntax highlighting
- Dark mode support

### 4. User Features
- Create account
- Update profile
- Dark/light theme
- Track statistics

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Shift + Enter | New line in message |
| Enter | Send message |
| Escape | Close modals |

## Tips for Best Results

1. **Be Specific**: Ask clear, specific questions
2. **Code Context**: Provide code when debugging
3. **Language Selection**: Specify programming language
4. **Ask Follow-ups**: Get clarifications and examples
5. **Save Projects**: Organize different tasks separately

## Common Tasks

### Create a New Project
1. Click "New Project" in sidebar
2. Enter project name and language
3. Click "Create"
4. Start chatting!

### Switch Projects
1. Click project name in sidebar
2. Chat history loads automatically

### Delete a Project
1. Hover over project in sidebar
2. Click trash icon
3. Confirm deletion

### Toggle Dark Mode
1. Click moon/sun icon in navbar
2. Theme applies instantly

### Get Help
1. Click your avatar in navbar
2. Click "Settings"
3. Or check documentation

## Performance Tips

- **Clear old projects**: Keep only active projects
- **Browser cache**: Clear if issues occur
- **Network**: Best with stable internet
- **API rate limits**: Don't spam requests

## Security Notes

- ✅ Passwords are hashed with bcrypt
- ✅ JWT tokens expire after 7 days
- ✅ API has rate limiting
- ✅ HTTPS in production
- ✅ Never share your API keys

## Need Help?

1. 📖 Check documentation files
2. 🔍 Search GitHub issues
3. 💬 Check error messages in console
4. 🛠️ Try the troubleshooting section above

## What's Next?

After getting familiar with the app:

1. **Deploy it**: Follow [Deployment Guide](./DEPLOYMENT.md)
2. **Customize it**: Modify UI, add features
3. **Share it**: With your friends and team
4. **Enhance it**: Add more AI features

## Useful Links

- [React Documentation](https://react.dev)
- [Express Documentation](https://expressjs.com)
- [MongoDB Documentation](https://docs.mongodb.com)
- [Tailwind CSS](https://tailwindcss.com)
- [DeepSeek API](https://www.deepseek.com)

---

**Happy Coding! 🎉**

Made with ❤️ for the coding community
