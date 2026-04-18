const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');
const fileUpload = require('express-fileupload');
const http = require('http');
const socketIO = require('socket.io');
const passport = require('passport');
const connectDB = require('./config/db');
const { configurePassport } = require('./config/passport');
const { setupCollaboration } = require('./utils/collaboration');
const { startYjsServer } = require('./utils/yjsServer');
const Activity = require('./models/Activity');
const auth = require('./middleware/authMiddleware');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();
const server = http.createServer(app);

// Passport (SSO)
app.use(passport.initialize());
configurePassport(passport);

// Setup Socket.IO with CORS and keepalive settings
const io = socketIO(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
  pingInterval: 25000,        // Send ping every 25 seconds
  pingTimeout: 60000,         // Wait 60 seconds for pong before disconnect
  transports: ['websocket', 'polling'],  // Prefer websocket, fallback to polling
  allowUpgrades: true,
  reconnection: true,
  reconnectionDelayMax: 5000,
});

// Setup real-time collaboration
setupCollaboration(io);

// Middleware
app.use(cors());

const requestBodyLimit = process.env.REQUEST_BODY_LIMIT || '100mb';
app.use(express.json({ limit: requestBodyLimit }));
app.use(express.urlencoded({ extended: true, limit: requestBodyLimit }));
app.use(fileUpload({
  limits: {
    fileSize: Number(process.env.FILE_UPLOAD_LIMIT_BYTES || 100 * 1024 * 1024),
  },
  abortOnLimit: true,
})); // File upload middleware
app.use(express.static('uploads')); // Serve uploaded files

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests, please try again later.',
});

app.use(limiter);

// More strict rate limit for auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000, // Very high for development - disable in production!
  skipSuccessfulRequests: true,
});

// Attach io to app so controllers can access it
app.set('io', io);

// Root status endpoint
app.get('/', (req, res) => {
  res.status(200).send('CodeDude backend is running ✅. Visit http://localhost:5173 for the UI or /api for API status.');
});

// Root API status endpoint
app.get('/api', (req, res) => {
  res.json({
    message: 'CodeDude API is running ✅',
    health: '/api/health',
    endpoints: {
      auth: '/api/auth',
      chat: '/api/chat',
      projects: '/api/projects',
      compile: '/api/compile',
      branches: '/api/branches',
      issues: '/api/issues',
      releases: '/api/releases',
      ai: '/api/ai'
    },
    frontend: 'http://localhost:5173',
    version: '1.0.0'
  });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK ✅', timestamp: new Date() });
});

// Routes
const authRoutes = require('./routes/authRoutes');
const chatRoutes = require('./routes/chatRoutes');
const teamChatRoutes = require('./routes/teamChatRoutes');
const compileRoutes = require('./routes/compileRoutes');
const commitRoutes = require('./routes/commits');
const folderRoutes = require('./routes/folders');
const activityRoutes = require('./routes/activityRoutes');
const teamRoutes = require('./routes/teamRoutes');
const branchRoutes = require('./routes/branchRoutes');
const issueRoutes = require('./routes/issueRoutes');
const releaseRoutes = require('./routes/releaseRoutes');
const webhookRoutes = require('./routes/webhookRoutes');
const aiRoutes = require('./routes/aiRoutes');

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/team', teamChatRoutes);
app.use('/api/projects', teamRoutes);
app.use('/api/compile', compileRoutes);
app.use('/api/commits', commitRoutes);
app.use('/api/branches', branchRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api/releases', releaseRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/folders', folderRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/ai', aiRoutes);

// ============ DEBUG: Check all activities in database ============
app.get('/api/debug/all-activities', async (req, res) => {
  try {
    const count = await Activity.countDocuments();
    const activities = await Activity.find({}).limit(50).lean();
    
    console.log('📊 Debug: Found', count, 'activities in database');
    console.log('Sample activities:', activities);
    
    res.json({
      totalCount: count,
      sampleActivities: activities,
      message: `Found ${count} activities in database`
    });
  } catch (error) {
    console.error('Error fetching debug activities:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============ QUICK ACTIVITY ENDPOINT ============
// Get all activities for a project
app.get('/api/project/:projectId/activities', auth, async (req, res) => {
  try {
    const { projectId } = req.params;
    
    console.log('🔍 Fetching activities for projectId:', projectId);
    
    // Query for activities matching projectId (as ObjectId OR string)
    const mongoose = require('mongoose');
    let query = {};
    
    if (projectId && projectId !== 'undefined') {
      // Try to match both ObjectId and string versions
      try {
        const objectId = mongoose.Types.ObjectId(projectId);
        query = { projectId: { $in: [objectId, projectId] } };
      } catch (e) {
        // If it's not a valid ObjectId, just search by string
        query = { projectId };
      }
    }
    
    const activities = await Activity.find(query)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    
    console.log('📋 Found', activities.length, 'activities');
    
    res.json(activities);
  } catch (error) {
    console.error('Error fetching activities:', error);
    res.status(500).json({ message: 'Error fetching activities' });
  }
});

// Get recent activities (last 20)
app.get('/api/project/:projectId/activities/recent', auth, async (req, res) => {
  try {
    const { projectId } = req.params;
    
    console.log('🔍 Fetching recent activities for projectId:', projectId);
    
    // Query for activities matching projectId (as ObjectId OR string)
    const mongoose = require('mongoose');
    let query = {};
    
    if (projectId && projectId !== 'undefined') {
      // Try to match both ObjectId and string versions
      try {
        const objectId = mongoose.Types.ObjectId(projectId);
        query = { projectId: { $in: [objectId, projectId] } };
      } catch (e) {
        // If it's not a valid ObjectId, just search by string
        query = { projectId };
      }
    }
    
    const activities = await Activity.find(query)
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();
    
    console.log('📋 Found', activities.length, 'recent activities');
    
    res.json(activities);
  } catch (error) {
    console.error('Error fetching recent activities:', error);
    res.status(500).json({ message: 'Error fetching recent activities' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('🔴 Error Handler Triggered:');
  console.error('Stack:', err.stack);
  console.error('Message:', err.message);
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`🔌 WebSocket server ready for real-time collaboration`);
  startYjsServer();
});
