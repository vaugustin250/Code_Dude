# 🚀 CodeBuddy - AI Coding Assistant

An open-source, free AI-powered coding assistant platform built to help friends and students with coding projects. Uses DeepSeek-Coder API for cost-effective AI responses.

## 📋 Features

✨ **Smart Chat Interface**
- ChatGPT-like UI for seamless interaction
- Real-time streaming responses
- Code highlighting with Prism.js
- Copy and download code snippets

📁 **Project Workspace**
- Organize multiple coding projects
- Persistent chat history per project
- Upload and analyze code files
- Notes and documentation support

👤 **User Management**
- JWT authentication
- Secure password hashing with bcrypt
- User profiles with avatars
- Email-based login/signup

🎨 **Modern UI**
- Dark mode support
- Tailwind CSS styling
- Fully responsive design
- Smooth animations

🔐 **Security & Rate Limiting**
- Rate limiting on API endpoints
- Protected routes
- Input validation
- Secure token management

## 🛠️ Tech Stack

**Frontend:**
- React 18 + Vite
- Tailwind CSS
- Lucide React Icons
- Axios
- Prism.js for code highlighting
- React Router v6

**Backend:**
- Node.js + Express
- MongoDB with Mongoose
- JWT for authentication
- Bcrypt for password hashing
- Multer for file uploads
- Rate limiting middleware

**Database:**
- MongoDB Atlas (Free Tier)

**AI:**
- DeepSeek-Coder API

## 📁 Project Structure

```
codedude/
├── codedude-backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── chatController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── chatRoutes.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Project.js
│   │   └── Message.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── utils/
│   │   └── deepseekClient.js
│   ├── uploads/
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── codedude-frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatBox.jsx
│   │   │   ├── MessageBubble.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   └── Dashboard.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── hooks/
│   │   │   └── useAuth.js
│   │   ├── utils/
│   │   │   └── api.js
│   │   ├── styles/
│   │   │   └── global.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── package.json
│   └── .env.example
│
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js 16+
- npm or yarn
- MongoDB Atlas account (free)
- DeepSeek API key

### Backend Setup

1. **Navigate to backend directory:**
```bash
cd codedude-backend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Create `.env` file:**
```bash
cp .env.example .env
```

4. **Configure environment variables:**
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/codedude
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
DEEPSEEK_API_KEY=your_deepseek_api_key_here
DEEPSEEK_API_ENDPOINT=https://api.deepseek.com/v1/chat/completions
DEEPSEEK_MODEL=deepseek-coder
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

5. **Start the backend server:**
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory:**
```bash
cd codedude-frontend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Create `.env` file:**
```bash
cp .env.example .env
```

4. **Start the development server:**
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## 📚 API Documentation

### Authentication Endpoints

**POST /api/auth/signup**
- Register a new user
- Request body: `{ username, email, password, confirmPassword }`
- Returns: `{ token, user }`

**POST /api/auth/login**
- Login with email and password
- Request body: `{ email, password }`
- Returns: `{ token, user }`

**GET /api/auth/profile**
- Get user profile (requires auth)
- Returns: `{ user }`

**PUT /api/auth/profile**
- Update user profile (requires auth)
- Request body: `{ username, avatar }`
- Returns: `{ message, user }`

### Chat Endpoints

**POST /api/chat/send**
- Send a message and get AI response (requires auth)
- Request body: `{ projectId, message, codeSnippet }`
- Returns: `{ userMessage, aiMessage }`

**GET /api/chat/messages/:projectId**
- Get all messages in a project (requires auth)
- Returns: `{ messages: [] }`

**DELETE /api/chat/message/:messageId**
- Delete a message (requires auth)
- Returns: `{ message }`

**POST /api/chat/project**
- Create a new project (requires auth)
- Request body: `{ name, description, language }`
- Returns: `{ message, project }`

**GET /api/chat/projects**
- Get all user projects (requires auth)
- Returns: `{ projects: [] }`

**GET /api/chat/project/:projectId**
- Get a specific project (requires auth)
- Returns: `{ project }`

**PUT /api/chat/project/:projectId**
- Update a project (requires auth)
- Request body: `{ name, description, language, notes }`
- Returns: `{ message, project }`

**DELETE /api/chat/project/:projectId**
- Delete a project (requires auth)
- Returns: `{ message }`

## 🔌 Component Documentation

### ChatBox
Main chat interface component that handles message display and input.
- Props: `projectId`, `messages`, `setMessages`, `loading`, `setLoading`
- Features: Message input, code mode, auto-scroll, loading state

### MessageBubble
Renders individual messages with code highlighting.
- Props: `message`, `onDelete`
- Features: Code highlighting, copy/download, timestamps, reactions

### Sidebar
Project navigation and management panel.
- Props: `projects`, `onSelectProject`, `activeProjectId`, `onRefresh`
- Features: Project creation, deletion, quick navigation

### Navbar
Top navigation bar with theme toggle and user menu.
- Props: `onMenuClick`, `isDark`, `onThemeToggle`
- Features: User profile, settings, logout, theme switching

## 🔐 Authentication Flow

1. User registers/logs in
2. Backend validates credentials and generates JWT token
3. Token stored in localStorage
4. Token sent in Authorization header for protected routes
5. Middleware verifies token on each request
6. Unauthorized requests redirect to login

## 🌐 Deployment

### Backend (Render)

1. Push code to GitHub
2. Connect GitHub repo to Render
3. Set environment variables
4. Deploy

### Frontend (Vercel)

1. Push code to GitHub
2. Connect GitHub repo to Vercel
3. Set build command: `npm run build`
4. Set output directory: `dist`
5. Deploy

### Database (MongoDB Atlas)

1. Create free cluster
2. Get connection string
3. Whitelist IP addresses
4. Update MONGODB_URI in .env

## 📝 Environment Variables

### Backend (.env)
```
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/db
JWT_SECRET=your_secret_key
DEEPSEEK_API_KEY=your_api_key
DEEPSEEK_API_ENDPOINT=https://api.deepseek.com/v1/chat/completions
DEEPSEEK_MODEL=deepseek-coder
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
```

## 🧪 Testing

### Test Login
```
Email: demo@example.com
Password: demo123
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## 💡 Tips for Using CodeBuddy

1. **Code Mode**: Use the paperclip icon to switch to code mode for better code analysis
2. **Project Organization**: Create separate projects for different coding tasks
3. **Copy & Download**: Use the copy button to quickly get code, or download for local use
4. **Save History**: All conversations are automatically saved to your project
5. **Dark Mode**: Toggle dark mode from the navbar for comfortable coding at night

## 🐛 Troubleshooting

**Port already in use:**
```bash
# On Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# On Linux/Mac
lsof -i :5000
kill -9 <PID>
```

**MongoDB connection error:**
- Check connection string in .env
- Verify IP address is whitelisted in MongoDB Atlas
- Ensure password doesn't contain special characters (URL encode if needed)

**DeepSeek API errors:**
- Verify API key is valid
- Check API endpoint URL
- Ensure you have API credits available

## 📞 Support

For issues and questions, please create an issue in the GitHub repository.

---

**Made with ❤️ for the coding community**
