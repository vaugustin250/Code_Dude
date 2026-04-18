# Deployment Guide

## Prerequisites
- Node.js 16+
- MongoDB Atlas account (free tier)
- DeepSeek API key
- GitHub account
- Render account (backend)
- Vercel account (frontend)

## Database Setup (MongoDB Atlas)

1. **Create Cluster**
   - Go to mongodb.com/cloud/atlas
   - Create free account
   - Create new project
   - Create M0 free cluster

2. **Create Database User**
   - Go to Database Access
   - Click "Add New Database User"
   - Create username and password
   - Save credentials for connection string

3. **Get Connection String**
   - Click "Connect" on cluster
   - Choose "Connect your application"
   - Copy connection string
   - Replace `<username>`, `<password>`, and `<database>`

4. **Whitelist IP**
   - Go to Network Access
   - Click "Add IP Address"
   - Select "Allow Access from Anywhere" (0.0.0.0/0)

## Backend Deployment (Render)

### Step 1: Prepare GitHub Repository
```bash
git add .
git commit -m "Initial commit"
git push origin main
```

### Step 2: Create Render Account
- Go to https://render.com
- Sign up with GitHub

### Step 3: Deploy Backend
1. Click "New +" → "Web Service"
2. Connect GitHub repository
3. Fill in service details:
   - **Name**: codedude-api
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`

4. Add Environment Variables:
   ```env
   PORT=5000
   NODE_ENV=production
   MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/codedude?retryWrites=true&w=majority
   JWT_SECRET=your_production_jwt_secret_key_here
   JWT_EXPIRE=7d
   DEEPSEEK_API_KEY=your_deepseek_api_key
   DEEPSEEK_API_URL=https://api.deepseek.com/chat/completions
   FRONTEND_URL=https://your-frontend-domain.vercel.app
   ```

5. Click "Create Web Service"
6. Wait for deployment (5-10 minutes)
7. Copy the generated URL (e.g., `https://codedude-api.onrender.com`)

## Frontend Deployment (Vercel)

### Step 1: Update Environment Variable
In `frontend/.env`:
```env
VITE_API_URL=https://codedude-api.onrender.com/api
```

### Step 2: Deploy to Vercel
1. Go to https://vercel.com
2. Click "Add New..." → "Project"
3. Import GitHub repository (frontend folder)
4. Fill in project settings:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

5. Add Environment Variables:
   ```env
   VITE_API_URL=https://codedude-api.onrender.com/api
   ```

6. Click "Deploy"
7. Wait for deployment

### Step 3: Update Backend FRONTEND_URL
1. Go back to Render dashboard
2. Open codedude-api service
3. Go to "Environment"
4. Update `FRONTEND_URL`:
   ```
   https://your-frontend-name.vercel.app
   ```

## Domain Configuration (Optional)

### Render Custom Domain
1. In Render dashboard, go to Settings
2. Add custom domain
3. Follow DNS instructions

### Vercel Custom Domain
1. In Vercel dashboard, go to Settings → Domains
2. Add custom domain
3. Follow DNS instructions

## Verification

Test your deployment:

```bash
# Test backend health
curl https://codedude-api.onrender.com/health

# Test signup
curl -X POST https://codedude-api.onrender.com/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "confirmPassword": "password123"
  }'
```

## Monitoring

### Render Logs
- Dashboard → Service → Logs

### Vercel Analytics
- Dashboard → Analytics

## Scaling Considerations

**Backend (Render)**
- Upgrade from free tier when traffic increases
- Monitor database connections
- Scale to higher tier for production

**Frontend (Vercel)**
- Auto-scales (no action needed)
- Monitor bandwidth usage

**Database (MongoDB)**
- Upgrade from free tier when exceeding limits
- Monitor storage and operations

## Common Issues

**502 Bad Gateway**: Backend not responding
- Check Render logs
- Verify environment variables
- Restart service

**CORS Error**: Frontend can't reach backend
- Verify `FRONTEND_URL` is correct
- Check backend `FRONTEND_URL` setting

**Slow API Responses**: 
- Check DeepSeek API rate limits
- Scale backend to higher tier
- Optimize database queries

## Cost Breakdown

- **MongoDB Atlas**: Free tier (~500 MB)
- **Render**: $7/month (Starter)
- **Vercel**: Free tier (generous limits)
- **DeepSeek API**: Pay-per-use (minimal for small projects)

**Total**: ~$7/month minimum

## Backup and Recovery

### MongoDB Backup
1. Set up Atlas automated backups
2. Restore from backup in Atlas UI

### Code Backup
- GitHub automatically backs up code
- Regular git commits recommended

## CI/CD Pipeline

Render and Vercel automatically deploy on push to main:
1. Commit code to GitHub
2. GitHub webhook triggers deployment
3. Automated tests run (if configured)
4. Deploy to production

## Security Checklist

- [ ] Change default JWT_SECRET
- [ ] Use strong MongoDB password
- [ ] Enable HTTPS (automatic on Render/Vercel)
- [ ] Set CORS whitelist properly
- [ ] Rotate API keys regularly
- [ ] Enable rate limiting
- [ ] Regular security updates

## Performance Optimization

1. **Frontend**
   - Enable gzip compression (Vercel default)
   - Optimize images
   - Code splitting in Vite

2. **Backend**
   - Database indexing
   - Connection pooling
   - Response caching

3. **Database**
   - Add indexes on frequently queried fields
   - Archive old messages

## Maintenance

- Monitor error logs weekly
- Update dependencies monthly
- Check API usage limits
- Review user feedback
- Performance optimization as needed
