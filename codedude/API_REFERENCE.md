# API Reference

## Base URL

- Development: `http://localhost:5000/api`
- Production: `https://your-backend-url.com/api`

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer YOUR_JWT_TOKEN
```

## Response Format

All API responses follow this format:

**Success:**
```json
{
  "message": "Success message",
  "data": { /* response data */ }
}
```

**Error:**
```json
{
  "message": "Error message"
}
```

## Authentication Endpoints

### POST /auth/signup

Register a new user.

**Request:**
```json
{
  "username": "string (3-50 chars, unique)",
  "email": "string (valid email, unique)",
  "password": "string (min 6 chars)",
  "confirmPassword": "string (must match password)"
}
```

**Response (200):**
```json
{
  "message": "User created successfully",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "ObjectId",
    "username": "string",
    "email": "string",
    "avatar": "string"
  }
}
```

**Errors:**
- 400: All fields required / Passwords don't match / User already exists
- 500: Server error

---

### POST /auth/login

Login with email and password.

**Request:**
```json
{
  "email": "string",
  "password": "string"
}
```

**Response (200):**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "ObjectId",
    "username": "string",
    "email": "string",
    "avatar": "string"
  }
}
```

**Errors:**
- 400: Email and password required
- 401: Invalid credentials
- 500: Server error

---

### GET /auth/profile

Get authenticated user's profile.

**Headers:**
```
Authorization: Bearer TOKEN
```

**Response (200):**
```json
{
  "user": {
    "id": "ObjectId",
    "username": "string",
    "email": "string",
    "avatar": "string",
    "totalMessages": "number",
    "totalRequests": "number",
    "isPremium": "boolean"
  }
}
```

**Errors:**
- 401: No token / Invalid token
- 404: User not found
- 500: Server error

---

### PUT /auth/profile

Update user profile.

**Headers:**
```
Authorization: Bearer TOKEN
```

**Request:**
```json
{
  "username": "string (optional)",
  "avatar": "string (optional, URL)"
}
```

**Response (200):**
```json
{
  "message": "Profile updated",
  "user": {
    "id": "ObjectId",
    "username": "string",
    "email": "string",
    "avatar": "string"
  }
}
```

**Errors:**
- 401: Invalid token
- 500: Server error

---

## Chat Endpoints

### POST /chat/send

Send a message and get AI response.

**Headers:**
```
Authorization: Bearer TOKEN
```

**Request:**
```json
{
  "projectId": "string (ObjectId)",
  "message": "string (required)",
  "codeSnippet": {
    "language": "string (optional)",
    "code": "string (optional)"
  }
}
```

**Response (200):**
```json
{
  "userMessage": {
    "_id": "ObjectId",
    "projectId": "ObjectId",
    "sender": "user",
    "content": "string",
    "createdAt": "ISO8601"
  },
  "aiMessage": {
    "_id": "ObjectId",
    "projectId": "ObjectId",
    "sender": "ai",
    "content": "string",
    "createdAt": "ISO8601"
  }
}
```

**Errors:**
- 400: Missing required fields
- 401: Invalid token
- 403: Unauthorized project access
- 500: AI API error

---

### GET /chat/messages/:projectId

Get all messages in a project.

**Headers:**
```
Authorization: Bearer TOKEN
```

**Response (200):**
```json
{
  "messages": [
    {
      "_id": "ObjectId",
      "projectId": "ObjectId",
      "userId": "ObjectId",
      "sender": "user|ai",
      "content": "string",
      "codeSnippet": { /* optional */ },
      "createdAt": "ISO8601"
    }
  ]
}
```

**Errors:**
- 401: Invalid token
- 403: Unauthorized project access
- 500: Server error

---

### DELETE /chat/message/:messageId

Delete a message.

**Headers:**
```
Authorization: Bearer TOKEN
```

**Response (200):**
```json
{
  "message": "Message deleted"
}
```

**Errors:**
- 401: Invalid token
- 403: Unauthorized
- 404: Message not found
- 500: Server error

---

## Project Endpoints

### POST /chat/project

Create a new project.

**Headers:**
```
Authorization: Bearer TOKEN
```

**Request:**
```json
{
  "name": "string (required)",
  "description": "string (optional)",
  "language": "string (optional, default: 'javascript')"
}
```

**Response (201):**
```json
{
  "message": "Project created",
  "project": {
    "_id": "ObjectId",
    "userId": "ObjectId",
    "name": "string",
    "description": "string",
    "language": "string",
    "tags": [],
    "files": [],
    "notes": "",
    "isActive": true,
    "createdAt": "ISO8601",
    "updatedAt": "ISO8601"
  }
}
```

**Errors:**
- 400: Missing required fields
- 401: Invalid token
- 500: Server error

---

### GET /chat/projects

Get all user's projects.

**Headers:**
```
Authorization: Bearer TOKEN
```

**Response (200):**
```json
{
  "projects": [
    {
      "_id": "ObjectId",
      "userId": "ObjectId",
      "name": "string",
      "description": "string",
      "language": "string",
      "createdAt": "ISO8601"
    }
  ]
}
```

**Errors:**
- 401: Invalid token
- 500: Server error

---

### GET /chat/project/:projectId

Get a specific project.

**Headers:**
```
Authorization: Bearer TOKEN
```

**Response (200):**
```json
{
  "project": {
    "_id": "ObjectId",
    "userId": "ObjectId",
    "name": "string",
    "description": "string",
    "language": "string",
    "tags": [],
    "files": [],
    "notes": "string",
    "isActive": boolean,
    "createdAt": "ISO8601"
  }
}
```

**Errors:**
- 401: Invalid token
- 403: Unauthorized access
- 404: Project not found
- 500: Server error

---

### PUT /chat/project/:projectId

Update a project.

**Headers:**
```
Authorization: Bearer TOKEN
```

**Request:**
```json
{
  "name": "string (optional)",
  "description": "string (optional)",
  "language": "string (optional)",
  "notes": "string (optional)"
}
```

**Response (200):**
```json
{
  "message": "Project updated",
  "project": {
    /* updated project object */
  }
}
```

**Errors:**
- 401: Invalid token
- 403: Unauthorized access
- 404: Project not found
- 500: Server error

---

### DELETE /chat/project/:projectId

Delete a project and all its messages.

**Headers:**
```
Authorization: Bearer TOKEN
```

**Response (200):**
```json
{
  "message": "Project deleted"
}
```

**Errors:**
- 401: Invalid token
- 403: Unauthorized access
- 404: Project not found
- 500: Server error

---

## Health Check

### GET /health

Check if server is running.

**Response (200):**
```json
{
  "message": "Server is running"
}
```

---

## Rate Limiting

The API implements rate limiting:

- **Auth endpoints**: 5 requests per 15 minutes per IP
- **Other endpoints**: 100 requests per 15 minutes per IP
- **Response header**: `X-RateLimit-Remaining`

When rate limited:
```json
{
  "message": "Too many requests, please try again later."
}
```

---

## Error Codes

| Code | Meaning |
|------|---------|
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Invalid/missing token |
| 403 | Forbidden - Access denied |
| 404 | Not Found - Resource doesn't exist |
| 429 | Too Many Requests - Rate limited |
| 500 | Server Error |

---

## Example Usage

### JavaScript/Axios

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api'
});

// Signup
const signup = async () => {
  const response = await api.post('/auth/signup', {
    username: 'myusername',
    email: 'my@email.com',
    password: 'password123',
    confirmPassword: 'password123'
  });
  localStorage.setItem('token', response.data.token);
};

// Send message
const sendMessage = async (projectId, message) => {
  const token = localStorage.getItem('token');
  const response = await api.post('/chat/send', {
    projectId,
    message
  }, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};
```

### cURL

```bash
# Signup
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "username": "myusername",
    "email": "my@email.com",
    "password": "password123",
    "confirmPassword": "password123"
  }'

# Get projects (with token)
curl -X GET http://localhost:5000/api/chat/projects \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

For more information, see the main README.md and setup guides.
