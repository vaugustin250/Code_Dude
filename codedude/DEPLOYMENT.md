# Deployment Guide

## Prerequisites

- GitHub account
- Vercel account (for frontend)
- Render account (for backend)
- MongoDB Atlas account (for database)
- DeepSeek API key

## Backend Deployment (Render)

### Step 1: Prepare Backend for Deployment

1. Create `.env.production` or update `.env.example`:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/codedude-prod
JWT_SECRET=use_a_very_strong_secret_here_minimum_32_characters
DEEPSEEK_API_KEY=your_production_api_key
DEEPSEEK_API_ENDPOINT=https://api.deepseek.com/v1/chat/completions
DEEPSEEK_MODEL=deepseek-coder
PORT=5000
NODE_ENV=production
FRONTEND_URL=https://your-frontend-url.vercel.app
```

2. Update package.json start script:
```json
"scripts": {
  "start": "node server.js"
}
```

### Step 2: Push to GitHub

```bash
cd codedude-backend
git init
git add .
git commit -m "Initial backend deployment"
git remote add origin https://github.com/your-username/codedude-backend.git
git push -u origin main
```

### Step 3: Deploy on Render

1. Go to https://render.com
2. Sign up/login with GitHub
3. Click "New +" → "Web Service"
4. Select your repository
5. Configure:
   - **Name**: codedude-backend
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
6. Add environment variables (from .env.production)
7. Click "Create Web Service"
8. Wait for deployment (usually 3-5 minutes)
9. Copy the URL (e.g., https://codedude-backend.render.com)

### Step 4: Verify Backend Deployment

```bash
curl https://your-render-url.com/api/health
```

## Frontend Deployment (Vercel)

### Step 1: Prepare Frontend for Deployment

1. Update `.env.production`:
```
VITE_API_URL=https://your-render-url.com/api
```

2. Build and test locally:
```bash
cd codedude-frontend
npm run build
npm run preview
```

### Step 2: Push to GitHub

```bash
cd codedude-frontend
git init
git add .
git commit -m "Initial frontend deployment"
git remote add origin https://github.com/your-username/codedude-frontend.git
git push -u origin main
```

### Step 3: Deploy on Vercel

1. Go to https://vercel.com
2. Sign up/login with GitHub
3. Click "Add New..." → "Project"
4. Import your repository
5. Configure:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
6. Add environment variable:
   - **VITE_API_URL**: https://your-render-url.com/api
7. Click "Deploy"
8. Wait for deployment (usually 1-2 minutes)

### Step 4: Verify Frontend Deployment

Visit https://your-project.vercel.app and test the application.

## MongoDB Atlas Configuration

### Step 1: Create Cluster

1. Go to https://cloud.mongodb.com
2. Create a free cluster
3. Choose region closest to you
4. Wait for cluster creation

### Step 2: Create Database User

1. Go to Database Access
2. Click "Add New Database User"
3. Create username and password
4. Choose "Password" authentication
5. Click "Add User"

### Step 3: Whitelist IP

1. Go to Network Access
2. Click "Add IP Address"
3. For production: Add specific IPs or use 0.0.0.0/0 (not recommended)
4. For Render: Add 0.0.0.0/0
5. Click "Confirm"

### Step 4: Get Connection String

1. Click "Databases" → "Connect"
2. Choose "Connect your application"
3. Copy connection string
4. Format: `mongodb+srv://username:password@cluster.mongodb.net/dbname`

## Post-Deployment Setup

### Update Backend URL

In the backend's Render dashboard:
1. Go to Environment
2. Update `FRONTEND_URL` to your Vercel URL
3. Redeploy

### Update CORS

Update backend `server.js` with production URL:
```javascript
const cors = require('cors');
const allowedOrigins = [
  'http://localhost:5173',
  'https://your-project.vercel.app'
];
app.use(cors({ origin: allowedOrigins }));
```

### Create Admin User (Optional)

```bash
# SSH into Render terminal or use MongoDB Compass
db.users.insertOne({
  username: "admin",
  email: "admin@example.com",
  password: "hashed_password",
  isPremium: true
})
```

## Monitoring & Maintenance

### Render Logs

Monitor backend logs:
1. Go to Render dashboard
2. Select your service
3. Click "Logs"
4. View real-time logs

### Vercel Analytics

Monitor frontend performance:
1. Go to Vercel dashboard
2. Select your project
3. Click "Analytics"

### MongoDB Monitoring

Monitor database performance:
1. Go to MongoDB Atlas
2. Click "Metrics" or "Monitoring"
3. View performance data

## SSL/HTTPS Configuration

Both Render and Vercel automatically provide SSL certificates.

For custom domains:
1. **Render**: Go to Settings → Custom Domain
2. **Vercel**: Go to Settings → Domains

## Scaling & Performance

### Database Optimization

```javascript
// Add indexes in MongoDB
db.messages.createIndex({ projectId: 1, createdAt: -1 })
db.projects.createIndex({ userId: 1, createdAt: -1 })
db.users.createIndex({ email: 1 })
```

### Backend Optimization

- Increase rate limits for legitimate traffic
- Implement caching with Redis
- Use database query optimization
- Monitor and optimize DeepSeek API calls

### Frontend Optimization

- Enable gzip compression
- Minify and compress assets
- Use image optimization
- Implement lazy loading

## Rollback Procedure

### Render Rollback

1. Go to Render dashboard
2. Select the service
3. Click "Deployments"
4. Select previous deployment
5. Click "Redeploy"

### Vercel Rollback

1. Go to Vercel dashboard
2. Click "Deployments"
3. Select previous deployment
4. Click "Rollback"

## Troubleshooting Deployment

### Issue: Build fails on Render
**Solution:**
- Check build logs
- Ensure all dependencies are in package.json
- Try: `npm install --legacy-peer-deps`
- Check Node version compatibility

### Issue: Frontend can't reach backend
**Solution:**
- Check VITE_API_URL in .env
- Verify backend is deployed and running
- Check CORS configuration
- Use curl to test backend endpoint

### Issue: Database connection timeout
**Solution:**
- Check MongoDB connection string
- Verify IP whitelist includes Render IP
- Check database user credentials
- Increase connection pool size

### Issue: Slow response times
**Solution:**
- Add database indexes
- Optimize DeepSeek API calls
- Implement caching
- Upgrade MongoDB tier
- Check rate limiting

## Security Checklist

- [ ] JWT_SECRET is strong (32+ characters)
- [ ] Database user password is strong
- [ ] MongoDB IP whitelist is secure
- [ ] HTTPS is enabled
- [ ] CORS is properly configured
- [ ] Environment variables are not exposed
- [ ] Rate limiting is enabled
- [ ] Error messages don't leak sensitive info
- [ ] Database backups are enabled
- [ ] API keys are rotated regularly

## Cost Optimization

1. **MongoDB**: Use M0 free cluster or M2/M5 shared tier
2. **Render**: Free tier has limitations; paid tiers start at $7/month
3. **Vercel**: Free tier included for hobby projects
4. **DeepSeek**: Use free tier API; monitor usage

## Maintenance Tasks

### Weekly
- Check error logs
- Monitor database size
- Verify backups

### Monthly
- Review API usage
- Check performance metrics
- Update dependencies
- Rotate API keys

### Quarterly
- Security audit
- Performance optimization
- Update documentation

---

For issues during deployment, check service status pages and documentation.
