# API Documentation

## Base URL
- Development: `http://localhost:5000/api`
- Production: `https://your-backend-domain.com/api`

## Authentication

All protected endpoints require JWT token in Authorization header:
```
Authorization: Bearer <token>
```

Tokens are valid for 7 days by default.

---

## Authentication Endpoints

### 1. Sign Up
**POST** `/auth/signup`

Register a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123",
  "confirmPassword": "securepassword123"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User created successfully",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error (400):**
```json
{
  "message": "Email already registered"
}
```

---

### 2. Login
**POST** `/auth/login`

Authenticate and get JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error (401):**
```json
{
  "message": "Invalid credentials"
}
```

---

### 3. Get Current User
**GET** `/auth/me`

Get authenticated user's profile.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

**Error (401):**
```json
{
  "message": "No token provided"
}
```

---

## Chat Endpoints

### 1. Create Project
**POST** `/chat/projects`

Create a new project workspace.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "Python Learning",
  "description": "Learning Python fundamentals",
  "language": "python"
}
```

**Language Options:**
- `python` (default)
- `javascript`
- `java`
- `cpp`
- `c`
- `html`
- `css`
- `other`

**Response (201):**
```json
{
  "success": true,
  "message": "Project created",
  "project": {
    "_id": "507f1f77bcf86cd799439012",
    "user": "507f1f77bcf86cd799439011",
    "name": "Python Learning",
    "description": "Learning Python fundamentals",
    "language": "python",
    "files": [],
    "messageCount": 0,
    "createdAt": "2024-01-15T10:00:00Z",
    "updatedAt": "2024-01-15T10:00:00Z"
  }
}
```

---

### 2. Get User Projects
**GET** `/chat/projects`

Fetch all projects for the current user.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "projects": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "user": "507f1f77bcf86cd799439011",
      "name": "Python Learning",
      "description": "Learning Python fundamentals",
      "language": "python",
      "files": [],
      "messageCount": 5,
      "createdAt": "2024-01-15T10:00:00Z",
      "updatedAt": "2024-01-15T10:00:00Z"
    }
  ]
}
```

---

### 3. Get Project by ID
**GET** `/chat/projects/:projectId`

Fetch specific project details.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "project": {
    "_id": "507f1f77bcf86cd799439012",
    "user": "507f1f77bcf86cd799439011",
    "name": "Python Learning",
    "description": "Learning Python fundamentals",
    "language": "python",
    "files": [],
    "messageCount": 5,
    "createdAt": "2024-01-15T10:00:00Z",
    "updatedAt": "2024-01-15T10:00:00Z"
  }
}
```

---

### 4. Delete Project
**DELETE** `/chat/projects/:projectId`

Delete a project and all associated messages.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Project deleted"
}
```

**Error (403):**
```json
{
  "message": "Not authorized"
}
```

---

### 5. Send Message
**POST** `/chat/projects/:projectId/messages`

Send a message to CodeBuddy AI.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "content": "How do I create a list in Python?",
  "codeLanguage": null
}
```

**Response (200):**
```json
{
  "success": true,
  "message": {
    "_id": "507f1f77bcf86cd799439013",
    "project": "507f1f77bcf86cd799439012",
    "user": "507f1f77bcf86cd799439011",
    "role": "assistant",
    "content": "In Python, you can create a list using square brackets [...]. Here are different ways:\n\n1. Empty list: my_list = []\n2. With values: my_list = [1, 2, 3, 'hello']\n3. Using list(): my_list = list()\n\nLists are mutable, so you can add/remove items after creation.",
    "tokens": 150,
    "createdAt": "2024-01-15T10:01:00Z"
  }
}
```

---

### 6. Get Project Messages
**GET** `/chat/projects/:projectId/messages`

Fetch messages for a project with pagination.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (default: 1) - Page number
- `limit` (default: 50) - Messages per page

**Example:**
```
GET /chat/projects/507f1f77bcf86cd799439012/messages?page=1&limit=50
```

**Response (200):**
```json
{
  "success": true,
  "messages": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "project": "507f1f77bcf86cd799439012",
      "user": "507f1f77bcf86cd799439011",
      "role": "user",
      "content": "How do I create a list in Python?",
      "createdAt": "2024-01-15T10:01:00Z"
    },
    {
      "_id": "507f1f77bcf86cd799439014",
      "project": "507f1f77bcf86cd799439012",
      "user": "507f1f77bcf86cd799439011",
      "role": "assistant",
      "content": "In Python, you can create a list using square brackets [...]. Here are different ways:\n\n1. Empty list: my_list = []\n2. With values: my_list = [1, 2, 3, 'hello']\n3. Using list(): my_list = list()",
      "tokens": 150,
      "createdAt": "2024-01-15T10:01:05Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 2,
    "pages": 1
  }
}
```

---

## Error Responses

### Common Error Codes

**400 Bad Request**
```json
{
  "message": "Please provide all required fields"
}
```

**401 Unauthorized**
```json
{
  "message": "Invalid token"
}
```

**403 Forbidden**
```json
{
  "message": "Not authorized"
}
```

**404 Not Found**
```json
{
  "message": "Project not found"
}
```

**429 Too Many Requests**
```json
{
  "message": "Too many requests from this IP, please try again later."
}
```

**500 Internal Server Error**
```json
{
  "message": "Internal Server Error"
}
```

---

## Rate Limiting

- **Authentication**: 5 requests per 15 minutes per IP
- **Chat Messages**: 100 requests per 15 minutes per IP

When rate limited, response includes:
```
HTTP/1.1 429 Too Many Requests
Retry-After: 300
```

---

## WebSocket (Future Enhancement)

For real-time streaming responses:
```javascript
// Coming soon - WebSocket support for streaming AI responses
```

---

## Code Examples

### JavaScript (Axios)
```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Example: Send message
const response = await api.post('/chat/projects/PROJECT_ID/messages', {
  content: 'How do I debug Python?',
});
```

### cURL
```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'

# Get projects (replace TOKEN with actual token)
curl -X GET http://localhost:5000/api/chat/projects \
  -H "Authorization: Bearer TOKEN"

# Send message
curl -X POST http://localhost:5000/api/chat/projects/PROJECT_ID/messages \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "How do I debug?"
  }'
```

### Python (Requests)
```python
import requests

API_URL = "http://localhost:5000/api"
token = "YOUR_TOKEN"

headers = {
    "Authorization": f"Bearer {token}",
    "Content-Type": "application/json"
}

# Send message
response = requests.post(
    f"{API_URL}/chat/projects/PROJECT_ID/messages",
    headers=headers,
    json={"content": "How do I debug Python?"}
)

print(response.json())
```

---

## Versioning

Current API Version: `v1`

Future versions will use `/api/v2/`, etc.

---

## Support

For issues or questions:
- GitHub Issues: [Report a bug](https://github.com/your-repo/issues)
- Email: support@codedude.dev
