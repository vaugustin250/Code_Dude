# 🎯 CodeBuddy - Start Here!

Welcome to **CodeBuddy**, an AI-powered coding assistant built with modern technologies!

---

## 🚀 Quick Start (5 Minutes)

### On Windows:
```bash
start.bat
```

### On macOS/Linux:
```bash
chmod +x start.sh
./start.sh
```

Or manually:

```bash
# Terminal 1: Backend
cd backend
npm install
npm run dev

# Terminal 2: Frontend
cd frontend
npm install
npm run dev
```

Then open: http://localhost:5173

---

## 📚 Documentation Guide

### First Time? Start Here 👇

| Document | Purpose | Read Time |
|----------|---------|-----------|
| **[README.md](./README.md)** | Complete project guide | 10 min |
| **[QUICKSTART.md](./QUICKSTART.md)** | 5-minute setup | 3 min |
| **[PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)** | Project overview | 5 min |

### For Developers 👇

| Document | Purpose | Read Time |
|----------|---------|-----------|
| **[DEVELOPMENT.md](./DEVELOPMENT.md)** | Dev setup & guidelines | 15 min |
| **[API.md](./API.md)** | API endpoints & examples | 10 min |
| **[FILE_INDEX.md](./FILE_INDEX.md)** | File structure reference | 5 min |

### For DevOps/Deployment 👇

| Document | Purpose | Read Time |
|----------|---------|-----------|
| **[DEPLOYMENT.md](./DEPLOYMENT.md)** | Production setup | 20 min |

---

## 🎯 What is CodeBuddy?

**CodeBuddy** is a full-stack web application that provides:

✅ **AI-Powered Code Help** - Chat with DeepSeek AI for coding assistance
✅ **Project Workspaces** - Organize code by projects and languages  
✅ **Chat History** - Save all conversations for reference
✅ **Modern UI** - Beautiful, responsive design inspired by ChatGPT
✅ **Secure** - JWT authentication, password hashing, rate limiting

**Perfect for:**
- Students learning to code
- Developers seeking quick help
- Teams collaborating on projects
- Anyone debugging code

---

## 🛠 Technology Stack

```
Frontend          Backend          Database
─────────────────────────────────────────────
React 18    ──→  Express.js   ──→  MongoDB
Vite            Node.js            Atlas
Tailwind CSS    JWT + bcryptjs
Axios           DeepSeek API
React Router
```

---

## 📦 What's Included

✅ **40+ Production-Ready Files**
- Backend: Controllers, Routes, Models, Middleware, Utils
- Frontend: Pages, Components, Hooks, Context, Utils
- Configuration: Vite, Tailwind, PostCSS

✅ **1600+ Lines of Documentation**
- README, API docs, Dev guide, Deployment guide

✅ **1400+ Lines of Production Code**
- Backend: ~600 lines
- Frontend: ~800 lines

✅ **Security Built-In**
- JWT authentication
- Password hashing
- Rate limiting
- Input validation

---

## 🚀 How to Run

### Prerequisites
- Node.js 16+
- npm or yarn
- MongoDB Atlas account (free)
- DeepSeek API key

### Setup (First Time Only)

1. **Clone/Navigate to project**
```bash
cd "d:\Code dude"
```

2. **Backend Setup**
```bash
cd backend
npm install
# Create .env file and add:
# MONGODB_URI=your_mongodb_connection_string
# DEEPSEEK_API_KEY=your_api_key
# (See .env.example for template)
```

3. **Frontend Setup**
```bash
cd ../frontend
npm install
# .env already configured for localhost
```

### Run Development Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
# Backend runs on http://localhost:5000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
# Frontend runs on http://localhost:5173
```

### Access Application
Open http://localhost:5173 in your browser

---

## 🎮 How to Use CodeBuddy

### 1. Create Account
- Sign up with email and password
- Login to dashboard

### 2. Create Project
- Click "New Project"
- Choose programming language
- Start coding!

### 3. Chat with AI
- Type your coding question
- Get instant AI response
- Save all conversations
- Create multiple projects

### 4. Manage Projects
- View all your projects
- Delete projects you don't need
- Switch between projects anytime

---

## 📂 Project Structure

```
d:/Code dude/
├── backend/                    # Express.js API
│   ├── src/
│   │   ├── config/            # Database config
│   │   ├── models/            # MongoDB schemas
│   │   ├── controllers/       # Route handlers
│   │   ├── routes/           # API endpoints
│   │   ├── middleware/       # Auth, errors, rate limiting
│   │   └── utils/            # AI client, JWT, validation
│   ├── server.js             # Main entry point
│   ├── package.json
│   └── .env                  # Local config
│
├── frontend/                  # React + Vite
│   ├── src/
│   │   ├── pages/            # Login, Register, Dashboard
│   │   ├── components/       # ChatBox, Sidebar, etc.
│   │   ├── hooks/            # useAuth, useChatAPI
│   │   ├── context/          # AuthContext
│   │   └── utils/            # API client
│   ├── index.html            # HTML template
│   ├── vite.config.js        # Build config
│   ├── package.json
│   └── .env                  # Local config
│
├── Documentation/
│   ├── README.md             # Start here!
│   ├── QUICKSTART.md         # 5-min setup
│   ├── API.md                # API reference
│   ├── DEVELOPMENT.md        # Dev guide
│   ├── DEPLOYMENT.md         # Production setup
│   ├── PROJECT_SUMMARY.md    # Project overview
│   └── FILE_INDEX.md         # File reference
│
├── start.bat                 # Windows startup script
├── start.sh                  # macOS/Linux startup script
└── .gitignore               # Git ignore rules
```

---

## 🔑 Environment Variables

### Backend `.env`
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/codedude
JWT_SECRET=your_secret_key
DEEPSEEK_API_KEY=your_api_key
DEEPSEEK_API_URL=https://api.deepseek.com/chat/completions
FRONTEND_URL=http://localhost:5173
```

### Frontend `.env`
```env
VITE_API_URL=http://localhost:5000/api
```

See `.env.example` files for templates.

---

## 🧪 Test Account

Want to test without creating an account?

```
Email: test@example.com
Password: password123
```

Create this account first by signing up!

---

## 🚢 Deploy to Production

### Backend → Render (Free)
1. Push to GitHub
2. Connect repo to Render
3. Set environment variables
4. Deploy! 

See [DEPLOYMENT.md](./DEPLOYMENT.md) for details.

### Frontend → Vercel (Free)
1. Push to GitHub
2. Connect repo to Vercel
3. Set VITE_API_URL
4. Deploy!

Total cost: ~$7/month (just backend)

---

## 🐛 Common Issues

| Problem | Solution |
|---------|----------|
| Port 5000 in use | `npx kill-port 5000` or change PORT in .env |
| Can't connect to MongoDB | Verify connection string and IP whitelist |
| API returning 401 | Clear localStorage and login again |
| Frontend stuck on loading | Check browser console for errors |
| DeepSeek API error | Verify API key and rate limits |

More help in [TROUBLESHOOTING section](./README.md#-troubleshooting)

---

## 💡 Features Included

✅ User authentication (signup/login)
✅ Multiple project workspaces
✅ Real-time AI chat
✅ Chat history storage
✅ Dark theme UI
✅ Responsive design
✅ Rate limiting
✅ Error handling
✅ Security (JWT, bcrypt, CORS)

Future:
- [ ] Code syntax highlighting
- [ ] File upload for analysis
- [ ] Export chat history
- [ ] Streaming responses
- [ ] Mobile app

---

## 📖 Learning Resources

### Backend (Node.js/Express)
- [Express.js Guide](https://expressjs.com)
- [MongoDB Docs](https://docs.mongodb.com)
- See [DEVELOPMENT.md](./DEVELOPMENT.md) for code patterns

### Frontend (React/Vite)
- [React Docs](https://react.dev)
- [Vite Guide](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- See [DEVELOPMENT.md](./DEVELOPMENT.md) for examples

### API Development
- [REST API Best Practices](https://restfulapi.net)
- [JWT Authentication](https://jwt.io)
- See [API.md](./API.md) for endpoint examples

---

## 🤝 Contributing

1. Fork repository
2. Create feature branch
3. Make changes
4. Test thoroughly
5. Submit pull request

See [DEVELOPMENT.md](./DEVELOPMENT.md) for code style guide.

---

## 📊 Project Stats

- **Backend Lines**: 600+
- **Frontend Lines**: 800+
- **Documentation**: 1600+
- **API Endpoints**: 9
- **Database Collections**: 3
- **React Components**: 5
- **Time to Complete**: ~4 hours local dev

---

## 🎓 Educational Value

Great for learning:
- Full-stack development
- React hooks and context
- Express.js routing
- MongoDB/Mongoose
- JWT authentication
- API design
- REST principles
- Error handling
- Security practices

---

## 📞 Support

**Documentation First!**
- Check [README.md](./README.md)
- Check [API.md](./API.md)
- Check [DEVELOPMENT.md](./DEVELOPMENT.md)

**Having issues?**
- Check browser console (F12)
- Check backend logs
- See [TROUBLESHOOTING](./README.md#-troubleshooting)

---

## 📋 Next Steps

### Ready to Start?
1. ✅ Read [QUICKSTART.md](./QUICKSTART.md) (3 min)
2. ✅ Configure .env files
3. ✅ Run `npm install` in both folders
4. ✅ Start backend and frontend
5. ✅ Create account
6. ✅ Create project
7. ✅ Chat with CodeBuddy!

### Want to Deploy?
1. ✅ Read [DEPLOYMENT.md](./DEPLOYMENT.md)
2. ✅ Create MongoDB Atlas cluster
3. ✅ Deploy backend to Render
4. ✅ Deploy frontend to Vercel
5. ✅ Share with friends!

### Want to Extend?
1. ✅ Read [DEVELOPMENT.md](./DEVELOPMENT.md)
2. ✅ Check [FILE_INDEX.md](./FILE_INDEX.md)
3. ✅ Start coding!

---

## ✨ Project Complete!

This is a **fully functional, production-ready** AI coding assistant.

- ✅ All files created
- ✅ Full documentation
- ✅ Ready to run locally
- ✅ Ready to deploy
- ✅ Easy to customize

**Now let's build something amazing!** 🚀

---

## 📄 License

MIT License - Use and modify freely

---

**Built with ❤️ for developers**

*Last updated: November 17, 2024*
