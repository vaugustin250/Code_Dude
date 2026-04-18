# Development Guide

## Project Structure Overview

```
codedude/
├── backend/                 # Node.js/Express API
├── frontend/               # React/Vite UI
└── documentation/          # All docs
```

## Backend Development

### File Organization

```
backend/
├── src/
│   ├── config/            # Configuration files
│   ├── models/            # MongoDB models
│   ├── controllers/       # Route handlers
│   ├── routes/           # API routes
│   ├── middleware/       # Express middleware
│   └── utils/            # Helper functions
├── server.js             # Entry point
├── package.json
└── .env
```

### Adding New Routes

1. **Create Controller** (`src/controllers/newController.js`)
```javascript
const handler = async (req, res, next) => {
  try {
    // Your logic
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

module.exports = { handler };
```

2. **Create Route** (`src/routes/newRoutes.js`)
```javascript
const express = require('express');
const { authMiddleware } = require('../middleware/authMiddleware');
const { handler } = require('../controllers/newController');

const router = express.Router();
router.post('/', authMiddleware, handler);

module.exports = router;
```

3. **Register Route** (`server.js`)
```javascript
const newRoutes = require('./src/routes/newRoutes');
app.use('/api/new', newRoutes);
```

### Adding New Models

Create in `src/models/NewModel.js`:
```javascript
const mongoose = require('mongoose');

const newSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('NewModel', newSchema);
```

### Database Queries

```javascript
// Create
const doc = await Model.create({ name: 'test' });

// Read
const doc = await Model.findById(id);
const docs = await Model.find({ status: 'active' });

// Update
await Model.findByIdAndUpdate(id, { name: 'new' });

// Delete
await Model.findByIdAndDelete(id);
```

## Frontend Development

### File Organization

```
frontend/src/
├── components/          # Reusable components
├── pages/              # Page components
├── hooks/              # Custom hooks
├── context/            # React context
├── utils/              # Helper functions
└── styles/             # CSS files
```

### Creating New Components

**Functional Component:**
```javascript
import React from 'react';

const MyComponent = ({ prop1, prop2 }) => {
  return (
    <div>
      {/* JSX */}
    </div>
  );
};

export default MyComponent;
```

### Using Hooks

**useAuth Hook:**
```javascript
import { useAuth } from '../hooks/useAuth';

function MyComponent() {
  const { user, logout, isAuthenticated } = useAuth();
  
  return (
    <div>
      {isAuthenticated && <button onClick={logout}>Logout</button>}
    </div>
  );
}
```

**useChatAPI Hook:**
```javascript
import { useChatAPI } from '../hooks/useChatAPI';

function ChatComponent() {
  const { sendMessage, loading, error } = useChatAPI();
  
  const handleSend = async (content) => {
    try {
      const message = await sendMessage(projectId, content);
      console.log(message);
    } catch (err) {
      console.error(err);
    }
  };
}
```

### API Calls

```javascript
import api from '../utils/api';

// GET request
const response = await api.get('/chat/projects');

// POST request
const response = await api.post('/chat/projects', {
  name: 'New Project',
  language: 'python',
});

// With error handling
try {
  const response = await api.post('/endpoint', data);
} catch (error) {
  const message = error.response?.data?.message || 'Error';
  console.error(message);
}
```

### Styling with Tailwind

```jsx
<div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
  <h1 className="text-xl font-bold text-white">Title</h1>
  <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded">
    Click me
  </button>
</div>
```

### Common Tailwind Classes

```
Colors: text-white, bg-gray-800, border-gray-700
Spacing: p-4, m-2, gap-3, px-4, py-2
Sizing: w-full, h-screen, min-h-screen
Display: flex, grid, block, hidden
Positioning: absolute, relative, fixed, sticky
Responsive: sm:, md:, lg:, xl:
States: hover:, focus:, disabled:, active:
```

## Testing

### Manual Testing Checklist

**Authentication**
- [ ] Sign up with valid credentials
- [ ] Sign up with existing email (error)
- [ ] Login with correct password
- [ ] Login with wrong password (error)
- [ ] Token persists on refresh

**Projects**
- [ ] Create project
- [ ] View all projects
- [ ] Select project
- [ ] Delete project
- [ ] Verify deleted project gone

**Chat**
- [ ] Send message
- [ ] Receive AI response
- [ ] Message history saved
- [ ] Multiple messages in order

### Running Tests

```bash
# Backend (if tests exist)
cd backend
npm test

# Frontend (if tests exist)
cd frontend
npm test
```

## Debugging

### Browser DevTools
1. Open DevTools (F12)
2. Check Console for errors
3. Network tab for API calls
4. Storage tab for localStorage/cookies

### Backend Logging

```javascript
console.log('Info:', data);
console.error('Error:', error);
console.warn('Warning:', message);
```

View logs in Render dashboard or terminal.

## Common Issues & Solutions

### CORS Error
**Problem**: "Access to XMLHttpRequest blocked by CORS"

**Solution**:
1. Check `FRONTEND_URL` in backend `.env`
2. Verify it matches frontend URL exactly
3. Restart backend

### Token Expired
**Problem**: "Token expired" error

**Solution**:
1. Clear localStorage
2. Log out and log in again
3. Check JWT_EXPIRE value

### Database Connection Error
**Problem**: "Cannot connect to MongoDB"

**Solution**:
1. Verify connection string
2. Check IP whitelist in MongoDB Atlas
3. Verify username/password

### AI API Error
**Problem**: "Failed to get response from AI"

**Solution**:
1. Check DEEPSEEK_API_KEY is valid
2. Verify API rate limits not exceeded
3. Check API endpoint URL

## Performance Tips

### Frontend
- Use React.memo for component optimization
- Lazy load components with React.lazy()
- Optimize bundle with tree-shaking
- Cache API responses when appropriate

### Backend
- Add database indexes on frequently queried fields
- Implement response caching
- Optimize queries with .select() to limit fields
- Use pagination for large result sets

### Database
- Index on `user` field in projects
- Index on `project` field in messages
- Archive old messages periodically

## Monitoring

### Backend Health
```bash
curl http://localhost:5000/health
```

### API Response Times
Monitor in browser Network tab or use tools like:
- Artillery (load testing)
- New Relic (monitoring)
- Sentry (error tracking)

## Security Best Practices

1. **Never commit `.env` file**
   ```bash
   echo ".env" >> .gitignore
   ```

2. **Rotate secrets regularly**
   - Change JWT_SECRET monthly
   - Rotate API keys quarterly

3. **Update dependencies**
   ```bash
   npm audit
   npm update
   ```

4. **Validate all inputs**
   - Server-side validation always
   - Sanitize user inputs
   - Check file types/sizes

5. **Use HTTPS in production**
   - Both frontend and backend
   - Enable CORS properly

## Contributing Workflow

1. Create feature branch
   ```bash
   git checkout -b feature/new-feature
   ```

2. Make changes and test
   ```bash
   git add .
   git commit -m "Add: description"
   ```

3. Push and create PR
   ```bash
   git push origin feature/new-feature
   ```

4. Request review
5. Merge after approval

## Code Style

### JavaScript
- Use ES6+ features
- Consistent naming (camelCase for variables)
- Use arrow functions
- Add JSDoc comments for functions

### React
- Use functional components
- Hooks for state management
- Props validation with PropTypes
- Separate concerns (components/hooks/utils)

Example:
```javascript
/**
 * Displays a chat message bubble
 * @param {Object} message - The message object
 * @param {boolean} isUser - Whether message is from user
 */
const MessageBubble = ({ message, isUser }) => {
  return (
    <div className={isUser ? 'user-message' : 'ai-message'}>
      {message.content}
    </div>
  );
};
```

## Resources

- [Express.js Docs](https://expressjs.com)
- [React Docs](https://react.dev)
- [MongoDB Docs](https://docs.mongodb.com)
- [Tailwind CSS](https://tailwindcss.com)
- [Vite Docs](https://vitejs.dev)
