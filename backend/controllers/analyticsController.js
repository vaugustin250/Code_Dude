/**
 * Analytics Controller - Generate project statistics and insights
 */

const ProjectAnalytics = require('../models/ProjectAnalytics');
const Project = require('../models/Project');
const Commit = require('../models/Commit');
const Message = require('../models/Message');

/**
 * Get project analytics dashboard
 */
exports.getProjectAnalytics = async (req, res) => {
  try {
    const { projectId } = req.params;
    const userId = req.userId;
    
    // Verify access
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    
    const hasAccess = project.userId.toString() === userId || 
                      project.members.some(m => m.userId.toString() === userId);
    if (!hasAccess) return res.status(403).json({ message: 'No access' });
    
    let analytics = await ProjectAnalytics.findOne({ projectId });
    
    if (!analytics) {
      // Generate analytics if not exists
      analytics = await generateAnalytics(projectId);
    }
    
    res.json(analytics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Generate project analytics
 */
async function generateAnalytics(projectId) {
  const analytics = new ProjectAnalytics({ projectId });
  
  // Calculate code metrics
  const codeMetrics = await calculateCodeMetrics(projectId);
  analytics.codeMetrics = codeMetrics;
  
  // Calculate activity metrics
  const activityMetrics = await calculateActivityMetrics(projectId);
  analytics.activityMetrics = activityMetrics;
  
  // Calculate team metrics
  const teamMetrics = await calculateTeamMetrics(projectId);
  analytics.teamMetrics = teamMetrics;
  
  // Calculate trends
  const trends = await calculateTrends(projectId);
  analytics.trends = trends;
  
  await analytics.save();
  return analytics;
}

/**
 * Calculate code metrics
 */
async function calculateCodeMetrics(projectId) {
  const project = await Project.findById(projectId).populate('files');
  
  let totalLines = 0;
  const languageMap = {};
  
  if (project.files) {
    project.files.forEach(file => {
      const lines = file.content ? file.content.split('\n').length : 0;
      totalLines += lines;
      
      const lang = getLanguageFromExtension(file.fileName);
      if (!languageMap[lang]) {
        languageMap[lang] = { lines: 0, files: 0 };
      }
      languageMap[lang].lines += lines;
      languageMap[lang].files += 1;
    });
  }
  
  const languages = Object.entries(languageMap).map(([lang, data]) => ({
    language: lang,
    lines: data.lines,
    files: data.files,
    percentage: Math.round((data.lines / totalLines) * 100) || 0
  }));
  
  return {
    totalLines,
    totalFiles: project.files ? project.files.length : 0,
    languages
  };
}

/**
 * Calculate activity metrics
 */
async function calculateActivityMetrics(projectId) {
  const commits = await Commit.find({ projectId });
  
  const totalCommits = commits.length;
  let totalChanges = 0;
  const hourMap = {};
  
  commits.forEach(commit => {
    totalChanges += (commit.changes || 0);
    
    const hour = new Date(commit.createdAt).getHours();
    hourMap[hour] = (hourMap[hour] || 0) + 1;
  });
  
  const mostActiveHour = Object.entries(hourMap)
    .sort((a, b) => b[1] - a[1])[0]?.[0] || 0;
  
  return {
    totalCommits,
    totalChanges,
    averageCommitSize: totalCommits > 0 ? Math.round(totalChanges / totalCommits) : 0,
    mostActiveHour: parseInt(mostActiveHour)
  };
}

/**
 * Calculate team metrics
 */
async function calculateTeamMetrics(projectId) {
  const project = await Project.findById(projectId).populate('members');
  const commits = await Commit.find({ projectId }).populate('userId');
  
  const contributorMap = {};
  
  commits.forEach(commit => {
    if (!contributorMap[commit.userId._id]) {
      contributorMap[commit.userId._id] = {
        userId: commit.userId._id,
        userName: commit.userId.username,
        commits: 0,
        linesAdded: 0,
        linesRemoved: 0,
        filesChanged: 0
      };
    }
    
    contributorMap[commit.userId._id].commits += 1;
    contributorMap[commit.userId._id].filesChanged += 1;
  });
  
  const contributorStats = Object.values(contributorMap);
  
  return {
    totalMembers: project.members ? project.members.length : 0,
    activeMembers: contributorStats.length,
    contributorStats,
    collaborationScore: calculateCollaborationScore(contributorStats)
  };
}

/**
 * Calculate collaboration score
 */
function calculateCollaborationScore(contributors) {
  if (contributors.length === 0) return 0;
  
  const totalCommits = contributors.reduce((sum, c) => sum + c.commits, 0);
  const avgCommits = totalCommits / contributors.length;
  const variance = contributors.reduce((sum, c) => sum + Math.pow(c.commits - avgCommits, 2), 0) / contributors.length;
  const stdDev = Math.sqrt(variance);
  
  // Score based on balance of contributions (lower std dev = higher score)
  const score = Math.max(0, 100 - (stdDev * 5));
  return Math.round(score);
}

/**
 * Calculate trends
 */
async function calculateTrends(projectId, days = 30) {
  const commits = await Commit.find({
    projectId,
    createdAt: { $gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000) }
  });
  
  const dateMap = {};
  
  commits.forEach(commit => {
    const date = new Date(commit.createdAt).toISOString().split('T')[0];
    if (!dateMap[date]) {
      dateMap[date] = {
        date: new Date(date),
        commits: 0,
        linesAdded: 0,
        linesRemoved: 0,
        activeUsers: new Set()
      };
    }
    dateMap[date].commits += 1;
    dateMap[date].linesAdded += commit.changes || 0;
    dateMap[date].activeUsers.add(commit.userId.toString());
  });
  
  return Object.values(dateMap).map(trend => ({
    date: trend.date,
    commits: trend.commits,
    linesAdded: trend.linesAdded,
    linesRemoved: 0,
    activeUsers: trend.activeUsers.size
  }));
}

/**
 * Get contributor leaderboard
 */
exports.getContributorLeaderboard = async (req, res) => {
  try {
    const { projectId } = req.params;
    
    const analytics = await ProjectAnalytics.findOne({ projectId });
    if (!analytics) return res.status(404).json({ message: 'Analytics not found' });
    
    const leaderboard = analytics.teamMetrics.contributorStats
      .sort((a, b) => b.commits - a.commits)
      .slice(0, 10);
    
    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Get activity timeline
 */
exports.getActivityTimeline = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { days = 30 } = req.query;
    
    const analytics = await ProjectAnalytics.findOne({ projectId });
    if (!analytics) return res.status(404).json({ message: 'Analytics not found' });
    
    const timeline = analytics.trends.slice(-parseInt(days));
    res.json(timeline);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Get language distribution
 */
exports.getLanguageDistribution = async (req, res) => {
  try {
    const { projectId } = req.params;
    
    const analytics = await ProjectAnalytics.findOne({ projectId });
    if (!analytics) return res.status(404).json({ message: 'Analytics not found' });
    
    res.json(analytics.codeMetrics.languages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Get user statistics
 */
exports.getUserStats = async (req, res) => {
  try {
    const { projectId, userId } = req.params;
    
    const analytics = await ProjectAnalytics.findOne({ projectId });
    if (!analytics) return res.status(404).json({ message: 'Analytics not found' });
    
    const userStats = analytics.teamMetrics.contributorStats
      .find(s => s.userId.toString() === userId);
    
    if (!userStats) {
      return res.status(404).json({ message: 'User not found in contributors' });
    }
    
    res.json(userStats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Refresh analytics
 */
exports.refreshAnalytics = async (req, res) => {
  try {
    const { projectId } = req.params;
    
    await ProjectAnalytics.deleteOne({ projectId });
    const analytics = await generateAnalytics(projectId);
    
    res.json({
      message: 'Analytics refreshed',
      analytics
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Helper function
 */
function getLanguageFromExtension(fileName) {
  const ext = fileName.split('.').pop().toLowerCase();
  const languageMap = {
    'js': 'JavaScript', 'jsx': 'JavaScript',
    'py': 'Python',
    'java': 'Java',
    'cpp': 'C++', 'cc': 'C++',
    'cs': 'C#',
    'go': 'Go',
    'rs': 'Rust',
    'php': 'PHP',
    'rb': 'Ruby',
    'ts': 'TypeScript',
    'tsx': 'TypeScript',
    'json': 'JSON',
    'html': 'HTML',
    'css': 'CSS'
  };
  return languageMap[ext] || ext.toUpperCase();
}

module.exports = exports;
