# Architecture & System Design

## System Overview

```
┌─────────────────────┐
│   Frontend (React)  │
│   - Vite + React18  │
│   - Tailwind CSS    │
│   - Lucide Icons    │
└──────────┬──────────┘
           │ HTTPS
           ▼
┌─────────────────────────────┐
│   Backend (Node.js Express) │
│   - Authentication (JWT)    │
│   - Rate Limiting           │
│   - Chat Logic              │
│   - Project Management      │
└──────────┬──────────────────┘
           │
      ┌────┴────┐
      ▼         ▼
  MongoDB   DeepSeek API
  Atlas     (AI Responses)
```

## Data Flow

### Authentication Flow

```
1. User enters credentials
   ↓
2. Frontend sends POST /auth/login
   ↓
3. Backend validates against MongoDB
   ↓
4. Backend generates JWT token
   ↓
5. Token returned to frontend
   ↓
6. Frontend stores in localStorage
   ↓
7. Token included in all future requests
```

### Chat Flow

```
1. User types message
   ↓
2. Frontend sends POST /chat/send (with projectId, message)
   ↓
3. Backend validates user & project
   ↓
4. Backend saves user message to MongoDB
   ↓
5. Backend sends message to DeepSeek API
   ↓
6. DeepSeek returns AI response
   ↓
7. Backend saves AI response to MongoDB
   ↓
8. Both messages returned to frontend
   ↓
9. Frontend displays messages and scrolls to bottom
```

## Database Schema Relationships

```
User
├── Projects (1:many)
│   └── Messages (1:many)
│       ├── sender (User.id or 'ai')
│       └── projectId (Project.id)
└── Profile Data

Project
├── User (many:1)
└── Messages (1:many)

Message
├── Project (many:1)
├── User (many:1)
└── Metadata
```

## Component Architecture

### Frontend Component Tree

```
App
├── AuthProvider
│   ├── Login Page
│   ├── Register Page
│   └── ProtectedRoute
│       └── Dashboard
│           ├── Navbar
│           │   ├── Theme Toggle
│           │   ├── User Menu
│           │   └── Logout
│           ├── Sidebar
│           │   ├── Project List
│           │   └── New Project Modal
│           └── ChatBox
│               ├── Messages Area
│               │   └── MessageBubble (repeating)
│               │       ├── User Message
│               │       ├── AI Message
│               │       ├── Code Highlighting
│               │       ├── Copy Button
│               │       └── Delete Button
│               └── Input Area
│                   ├── Textarea
│                   ├── Code Mode Toggle
│                   └── Send Button
```

## Backend Route Architecture

```
/api
├── /auth
│   ├── POST /signup
│   ├── POST /login
│   ├── GET /profile
│   └── PUT /profile
└── /chat (protected)
    ├── POST /send
    ├── GET /messages/:projectId
    ├── DELETE /message/:messageId
    ├── POST /project
    ├── GET /projects
    ├── GET /project/:projectId
    ├── PUT /project/:projectId
    └── DELETE /project/:projectId
```

## Middleware Stack

```
Request
  ↓
CORS Middleware
  ↓
Rate Limiter
  ↓
Body Parser (JSON)
  ↓
Routes
  ├─ Auth Routes (public)
  │  ├─ Signup
  │  └─ Login
  │
  └─ Chat Routes (protected)
     ├─ Auth Middleware (JWT verify)
     │  ├─ Send Message
     │  ├─ Get Messages
     │  ├─ Manage Projects
     │  └─ etc.
     │
     └─ Error Handler
```

## Error Handling Flow

```
Request
  ↓
Try-Catch Block
  ├─ Success → Send 200 response
  ├─ Validation Error → Send 400
  ├─ Auth Error → Send 401
  ├─ Permission Error → Send 403
  ├─ Not Found → Send 404
  └─ Server Error → Send 500
     ↓
  Error Handler Middleware
     ↓
  Log Error
     ↓
  Send Error Response
```

## State Management

### Frontend State

```
AuthContext (Global)
├── user
├── token
├── loading
├── error
├── isAuthenticated
└── Methods: login, logout, signup, getProfile

Component State (Local)
├── Dashboard
│   ├── projects
│   ├── activeProjectId
│   ├── messages
│   └── loading
├── Sidebar
│   ├── showNewProject
│   └── loading
└── ChatBox
    ├── input
    ├── codeMode
    ├── codeLanguage
    └── loading
```

## API Request/Response Cycle

```
Frontend
  │
  ├─ Create Request
  │  └─ Add Auth Token (Interceptor)
  │
  ├─ Send to Backend
  │
  └─ Receive Response
     ├─ Success (200-299)
     │  └─ Update State
     ├─ Error (300-599)
     │  ├─ Check Status Code
     │  ├─ 401 → Redirect to Login
     │  └─ Show Error Message
     │
     └─ Update UI
```

## Performance Optimization Strategies

### Frontend
- Code splitting with Vite
- Lazy loading of routes
- Memoization of components
- Efficient re-renders with React hooks
- Caching of API responses

### Backend
- Database indexing
- Connection pooling
- Caching strategies
- Pagination for large datasets
- Query optimization

### Database
- Indexes on frequently queried fields
- Document design for efficient queries
- TTL indexes for temporary data
- Sharding for scale (future)

## Security Architecture

```
Request
  ↓
CORS Validation
  ↓
Rate Limiting
  ↓
Input Validation
  ↓
JWT Verification (protected routes)
  ↓
Authorization Check (user owns resource)
  ↓
Database Operation
  ↓
Response (no sensitive data)
```

## Scalability Considerations

### Current (Small Scale)
- Single Node.js server
- Single MongoDB connection
- No caching layer
- Rate limiting per IP

### Medium Scale
- Load balancing across multiple servers
- Redis for caching
- Database read replicas
- Increased rate limits

### Large Scale
- Microservices architecture
- Message queue (RabbitMQ/Kafka)
- CDN for static assets
- Database sharding
- API gateway
- Monitoring and logging

## Deployment Architecture

```
GitHub (Source Code)
  │
  ├─ Vercel
  │  └─ Frontend (Built → Deployed)
  │
  ├─ Render
  │  └─ Backend (Auto-deployed)
  │
  └─ MongoDB Atlas
     └─ Database (Managed)

All connected via HTTPS
```

## Key Design Decisions

### 1. JWT Authentication
- Stateless
- Works well with scalable backend
- Easy token refresh
- Good security practices

### 2. MongoDB
- Flexible schema
- JSON-like documents
- Easy horizontal scaling
- Good for rapid development

### 3. React + Vite
- Fast development experience
- Excellent component reusability
- Large ecosystem
- Great performance

### 4. DeepSeek API
- Cost-effective
- Good code understanding
- Free tier available
- Educational purpose aligned

### 5. Separate Frontend/Backend
- Independent scaling
- Clear separation of concerns
- Easy to maintain
- Simple deployment

## Future Enhancements

### Phase 2
- [ ] Real-time chat with WebSockets
- [ ] File upload and analysis
- [ ] Code execution in browser
- [ ] Collaborative projects

### Phase 3
- [ ] Premium features
- [ ] Advanced analytics
- [ ] Team workspaces
- [ ] API for third-party integrations

### Phase 4
- [ ] Mobile app
- [ ] Voice input
- [ ] Video tutorials
- [ ] Community marketplace

## Technology Alternatives Considered

| Need | Chosen | Alternative |
|------|--------|-------------|
| Frontend Framework | React | Vue, Svelte |
| Build Tool | Vite | Webpack, Rollup |
| Styling | Tailwind | Bootstrap, Material-UI |
| Backend | Express | Fastify, Koa |
| Database | MongoDB | PostgreSQL, Firebase |
| Auth | JWT | Sessions, OAuth |
| Deployment | Render | Heroku, Railway |

---

For detailed implementation, see the source code and README files.
