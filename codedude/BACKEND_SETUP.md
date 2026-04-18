# Backend Setup & Installation Guide

## Prerequisites

- Node.js 16.x or higher
- npm or yarn
- MongoDB Atlas account (sign up at https://www.mongodb.com/cloud/atlas)
- DeepSeek API key

## Step-by-Step Setup

### 1. MongoDB Atlas Setup

1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up or log in
3. Create a free cluster
4. Create a database user with username and password
5. Whitelist your IP address
6. Get the connection string

Connection string format:
```
mongodb+srv://username:password@cluster-name.mongodb.net/database-name
```

### 2. DeepSeek API Setup

1. Visit https://www.deepseek.com or find a free mirror
2. Get your API key
3. Note the API endpoint URL

### 3. Backend Installation

```bash
# Navigate to backend directory
cd codedude-backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

### 4. Configure Environment Variables

Edit `.env` file with your credentials:

```
MONGODB_URI=mongodb+srv://your_username:your_password@your_cluster.mongodb.net/codedude
JWT_SECRET=create_a_random_secret_string_here_at_least_32_characters
DEEPSEEK_API_KEY=your_deepseek_api_key_here
DEEPSEEK_API_ENDPOINT=https://api.deepseek.com/v1/chat/completions
DEEPSEEK_MODEL=deepseek-coder
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

**Generating JWT_SECRET:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 5. Start the Backend

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

Server will start on `http://localhost:5000`

### 6. Verify Backend

```bash
curl http://localhost:5000/api/health
# Should return: {"message":"Server is running"}
```

## Database Schema

### User Model
```javascript
{
  username: String (unique, required),
  email: String (unique, required),
  password: String (hashed, required),
  avatar: String (default avatar URL),
  totalMessages: Number,
  totalRequests: Number,
  isPremium: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Project Model
```javascript
{
  userId: ObjectId (ref: User),
  name: String (required),
  description: String,
  language: String,
  tags: [String],
  files: [{
    fileName: String,
    fileUrl: String,
    uploadedAt: Date
  }],
  notes: String,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Message Model
```javascript
{
  projectId: ObjectId (ref: Project),
  userId: ObjectId (ref: User),
  sender: String (enum: 'user', 'ai'),
  content: String,
  codeSnippet: {
    language: String,
    code: String
  },
  isEdited: Boolean,
  reactions: [String],
  createdAt: Date,
  updatedAt: Date
}
```

## Common Issues & Solutions

### Issue: Cannot connect to MongoDB
**Solution:**
- Check connection string in .env
- Verify username and password are URL-encoded
- Check IP whitelist in MongoDB Atlas
- Ensure network access is enabled

### Issue: DeepSeek API returns 401
**Solution:**
- Verify API key is correct
- Check if API key has expired
- Ensure you have API credits

### Issue: Port 5000 already in use
**Solution:**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :5000
kill -9 <PID>
```

### Issue: Node modules not installing
**Solution:**
```bash
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

## Testing the Backend

### Test Signup
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123",
    "confirmPassword": "password123"
  }'
```

### Test Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Test Protected Route (use token from login)
```bash
curl -X GET http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Performance Optimization

### Rate Limiting
- Auth endpoints: 5 requests per 15 minutes per IP
- General endpoints: 100 requests per 15 minutes per IP

### Database Indexing
Add indexes for frequently queried fields:
```javascript
// In MongoDB Atlas, create indexes
db.messages.createIndex({ projectId: 1, createdAt: -1 })
db.projects.createIndex({ userId: 1, createdAt: -1 })
db.users.createIndex({ email: 1 })
```

## Production Deployment Checklist

- [ ] Set NODE_ENV=production
- [ ] Use strong JWT_SECRET
- [ ] Enable HTTPS
- [ ] Configure CORS properly
- [ ] Set up SSL certificates
- [ ] Configure MongoDB backups
- [ ] Enable authentication on MongoDB
- [ ] Set up error logging
- [ ] Configure rate limiting
- [ ] Use environment-specific configurations

## Scaling Considerations

1. **Database**: Use MongoDB Atlas M10+ cluster for production
2. **Caching**: Implement Redis for session management
3. **Load Balancing**: Use Render's auto-scaling
4. **CDN**: Serve static assets via CDN
5. **Monitoring**: Set up error tracking with Sentry

---

For more help, check the main README.md file.
