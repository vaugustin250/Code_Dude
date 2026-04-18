# CodeBuddy - AI-Powered Coding Assistant

A full-stack web application that provides AI-powered coding assistance using DeepSeek API. Users can chat with an intelligent bot for code help, debugging, and project guidance.

## 🌟 Features

✨ **AI Chat Interface**
- Real-time chat with DeepSeek-Coder AI
- Code generation and explanation
- Debugging assistance
- Project guidance

✨ **Project Workspace**
- Create multiple projects
- Organize code by language
- Save chat history per project
- Persistent data storage

✨ **Authentication**
- Secure JWT-based authentication
- Email/password registration and login
- Password hashing with bcryptjs

✨ **Modern UI**
- Dark-themed interface inspired by ChatGPT
- Responsive design
- Tailwind CSS styling
- Real-time message updates

## 🛠 Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Atlas)
- **ORM**: Mongoose
- **Authentication**: JWT + bcryptjs
- **API**: DeepSeek Coder API

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **Routing**: React Router v6

## 📦 Installation

### Backend Setup

1. **Clone and navigate to backend**
```bash
cd backend
npm install
```

2. **Configure environment variables**
Create `.env` file:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/codedude?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret_key_change_this_in_production
JWT_EXPIRE=7d
DEEPSEEK_API_KEY=your_deepseek_api_key
DEEPSEEK_API_URL=https://api.deepseek.com/chat/completions
FRONTEND_URL=http://localhost:5173
```

3. **Start the backend**
```bash
npm run dev
```

### Frontend Setup

1. **Navigate to frontend**
```bash
cd frontend
npm install
```

2. **Configure environment variables**
Create `.env` file:
```env
VITE_API_URL=http://localhost:5000/api
```

3. **Start the frontend**
```bash
npm run dev
```

## 🚀 Running the Application

### Development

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

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

### Production Build

**Backend:**
```bash
npm start
```

**Frontend:**
```bash
npm run build
npm run preview
```

## 📚 API Endpoints

### Authentication Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user (protected) |

### Chat Routes (All Protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat/projects` | Create new project |
| GET | `/api/chat/projects` | Get user's projects |
| GET | `/api/chat/projects/:projectId` | Get specific project |
| DELETE | `/api/chat/projects/:projectId` | Delete project |
| POST | `/api/chat/projects/:projectId/messages` | Send message to AI |
| GET | `/api/chat/projects/:projectId/messages` | Get project messages |

## 🧪 Testing

### Test User Credentials
```
Email: test@example.com
Password: password123
```

### Example API Requests

**Signup:**
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "confirmPassword": "password123"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

**Create Project:**
```bash
curl -X POST http://localhost:5000/api/chat/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "My Python Project",
    "description": "Learning Python basics",
    "language": "python"
  }'
```

## 🚢 Deployment

### Deploy Backend to Render

1. Push code to GitHub
2. Connect GitHub repo to Render
3. Set environment variables in Render dashboard
4. Deploy with `npm start`

### Deploy Frontend to Vercel

1. Push code to GitHub
2. Connect GitHub repo to Vercel
3. Set `VITE_API_URL` to your backend URL
4. Deploy automatically on push

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── db.js
│   │   └── env.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Project.js
│   │   └── Message.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── chatController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── chatRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorHandler.js
│   │   └── rateLimiter.js
│   └── utils/
│       ├── deepseekClient.js
│       ├── jwt.js
│       └── fileValidator.js
├── server.js
├── package.json
└── .env

frontend/
├── src/
│   ├── components/
│   │   ├── ChatBox.jsx
│   │   ├── Sidebar.jsx
│   │   ├── MessageBubble.jsx
│   │   ├── Navbar.jsx
│   │   └── ProtectedRoute.jsx
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Dashboard.jsx
│   │   ├── ProjectRoom.jsx
│   │   └── Chat.jsx
│   ├── hooks/
│   │   ├── useAuth.js
│   │   └── useChatAPI.js
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── utils/
│   │   └── api.js
│   ├── App.js
│   ├── main.jsx
│   └── index.css
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── package.json
└── .env
```

## 🔐 Security Features

- **Password Hashing**: bcryptjs with 10 salt rounds
- **JWT Tokens**: Secure token-based authentication
- **Rate Limiting**: Prevents API abuse
- **CORS Protection**: Configurable origin restriction
- **Input Validation**: Server-side validation for all inputs

## 🔄 Environment Variables

### Backend `.env`
```env
PORT=5000
NODE_ENV=development|production
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
DEEPSEEK_API_KEY=your_api_key
DEEPSEEK_API_URL=https://api.deepseek.com/chat/completions
FRONTEND_URL=http://localhost:5173|https://your-frontend.com
```

### Frontend `.env`
```env
VITE_API_URL=http://localhost:5000/api|https://your-backend.com/api
```

## 🐛 Troubleshooting

**CORS Error**: Ensure `FRONTEND_URL` in backend `.env` matches your frontend URL

**Cannot connect to MongoDB**: Verify connection string and network access in MongoDB Atlas

**API calls failing**: Check that backend is running and API URL is correct

**Authentication issues**: Clear localStorage and try logging in again

## 📝 License

MIT License

## 👥 Contributing

Contributions welcome! Please open an issue or submit a pull request.

## 📧 Support

For issues and questions, please open a GitHub issue.
