# Frontend Setup & Installation Guide

## Prerequisites

- Node.js 16.x or higher
- npm or yarn
- Backend running on http://localhost:5000

## Step-by-Step Setup

### 1. Frontend Installation

```bash
# Navigate to frontend directory
cd codedude-frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

### 2. Configure Environment Variables

Edit `.env` file:

```
VITE_API_URL=http://localhost:5000/api
```

### 3. Start the Development Server

```bash
npm run dev
```

Frontend will start on `http://localhost:5173`

## Development

### Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

## Project Structure

```
src/
├── components/
│   ├── ChatBox.jsx          # Main chat interface
│   ├── MessageBubble.jsx    # Individual message component
│   ├── Sidebar.jsx          # Project navigation
│   ├── Navbar.jsx           # Top navigation
│   └── ProtectedRoute.jsx   # Route protection component
├── pages/
│   ├── Login.jsx            # Login page
│   ├── Register.jsx         # Registration page
│   └── Dashboard.jsx        # Main dashboard
├── context/
│   └── AuthContext.jsx      # Global auth state
├── hooks/
│   └── useAuth.js           # Auth hook
├── utils/
│   └── api.js               # Axios instance with interceptors
├── styles/
│   └── global.css           # Global styles with Tailwind
├── App.jsx                  # Main app component
└── main.jsx                 # Entry point
```

## Component Guide

### ChatBox
Manages the chat interface and message handling.

```jsx
<ChatBox
  projectId={projectId}
  messages={messages}
  setMessages={setMessages}
  loading={loading}
  setLoading={setLoading}
/>
```

Features:
- Message input with shift+enter for multiline
- Code mode toggle
- Real-time response handling
- Auto-scroll to latest message
- Loading state

### MessageBubble
Renders individual messages with syntax highlighting.

```jsx
<MessageBubble
  message={message}
  onDelete={handleDelete}
/>
```

Features:
- Code block detection and highlighting
- Copy to clipboard
- Download code snippet
- Reaction buttons
- Timestamp display

### Sidebar
Project management and navigation.

```jsx
<Sidebar
  projects={projects}
  onSelectProject={handleSelect}
  activeProjectId={activeId}
  onRefresh={handleRefresh}
/>
```

Features:
- Create new projects
- Delete projects
- Switch between projects
- Collapsible sidebar

### Navbar
Top navigation with user menu and theme toggle.

```jsx
<Navbar
  onMenuClick={handleMenuClick}
  isDark={isDark}
  onThemeToggle={toggleTheme}
/>
```

Features:
- Theme toggle (dark/light mode)
- User profile menu
- Logout functionality
- Settings access

## Authentication Flow

1. User navigates to `/login` or `/register`
2. Credentials sent to backend
3. Backend returns JWT token
4. Token stored in localStorage
5. Token added to all API requests via interceptor
6. Protected routes check authentication status
7. Expired tokens redirect to login

## API Integration

### useAuth Hook

```jsx
import { useAuth } from '../hooks/useAuth';

function MyComponent() {
  const { user, token, login, logout, isAuthenticated } = useAuth();
  // Use auth methods and state
}
```

### API Calls

```jsx
import api from '../utils/api';

// GET request
const response = await api.get('/chat/projects');

// POST request
const response = await api.post('/chat/send', { projectId, message });

// DELETE request
await api.delete(`/chat/project/${projectId}`);
```

## Styling

### Tailwind CSS Classes

Common utility classes used:

```jsx
// Colors
bg-blue-600, text-gray-900, border-gray-300

// Sizing
w-full, h-screen, p-4, gap-3

// Layout
flex, grid, items-center, justify-between

// Responsive
sm:, md:, lg:, xl:, dark:

// Animations
hover:, transition, animate-spin
```

### Dark Mode

Automatically detected from user preference or manually toggled:

```jsx
// In HTML
document.documentElement.classList.add('dark');

// In Tailwind
dark:bg-gray-900, dark:text-gray-100
```

## Common Issues & Solutions

### Issue: CORS Error
**Solution:**
- Ensure backend is running on http://localhost:5000
- Check CORS configuration in backend
- Verify API_URL in .env

### Issue: Messages not loading
**Solution:**
- Check browser console for errors
- Verify network requests in DevTools
- Ensure backend is responding

### Issue: Login not working
**Solution:**
- Check credentials are correct
- Verify backend is running
- Check MongoDB connection
- Look at backend logs

### Issue: Code highlighting not working
**Solution:**
- Check if Prism CSS is loaded
- Verify code language is supported
- Ensure code blocks are formatted with ```language

### Issue: Dark mode not applying
**Solution:**
- Clear browser cache
- Check if dark class is applied to html element
- Verify Tailwind dark mode configuration

## Performance Tips

1. **Lazy Loading**: Components are code-split automatically by Vite
2. **Image Optimization**: Use efficient image formats
3. **Caching**: API responses are cached where appropriate
4. **Bundle Size**: Check bundle size with `npm run build`

## Testing

### Manual Testing Checklist

- [ ] Can register new user
- [ ] Can login with credentials
- [ ] Can create new project
- [ ] Can send message to AI
- [ ] Can receive AI response
- [ ] Can view message history
- [ ] Can copy code snippets
- [ ] Can download code
- [ ] Can delete messages
- [ ] Can delete projects
- [ ] Dark mode toggle works
- [ ] Responsive on mobile
- [ ] Logout works properly

### Browser DevTools

1. **Console**: Check for errors and logs
2. **Network**: Monitor API requests
3. **Application**: View localStorage and session storage
4. **Performance**: Check load times

## Deployment

### Build for Production

```bash
npm run build
```

Creates optimized `dist` folder.

### Environment for Production

```
VITE_API_URL=https://your-backend-url.com/api
```

### Vercel Deployment

1. Connect GitHub repository
2. Set build command: `npm run build`
3. Set output directory: `dist`
4. Add environment variables
5. Deploy

## Accessibility

The application includes:
- Semantic HTML
- ARIA labels where needed
- Keyboard navigation support
- Color contrast compliance
- Focus indicators

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

---

For more help, check the main README.md file and BACKEND_SETUP.md.
