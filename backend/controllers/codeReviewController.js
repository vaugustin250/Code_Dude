/**
 * Code Review Controller - Handle code reviews and pull requests
 */

const CodeReview = require('../models/CodeReview');
const Project = require('../models/Project');
const { generateDiff } = require('../utils/diffGenerator');

/**
 * Create code review / pull request
 */
exports.createReview = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { title, description, sourceFileId, oldCode, newCode, sourceBranch, reviewers } = req.body;
    const userId = req.userId;
    
    // Verify user has access to project
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    
    const hasAccess = project.userId.toString() === userId || 
                      project.members.some(m => m.userId.toString() === userId);
    if (!hasAccess) return res.status(403).json({ message: 'No access to project' });
    
    // Generate diff
    const diff = generateDiff(oldCode, newCode);
    
    const review = new CodeReview({
      projectId,
      title,
      description,
      sourceFileId,
      oldCode,
      newCode,
      diff: diff.changes,
      sourceBranch,
      author: {
        userId,
        userName: req.userName || 'Unknown',
        createdAt: new Date()
      },
      reviewers: reviewers ? reviewers.map(r => ({
        userId: r.userId,
        userName: r.userName,
        status: 'pending'
      })) : []
    });
    
    await review.save();
    
    res.status(201).json({
      message: 'Code review created',
      review
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Get all reviews for project
 */
exports.getProjectReviews = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { status } = req.query;
    
    const query = { projectId };
    if (status) query.status = status;
    
    const reviews = await CodeReview.find(query)
      .sort({ createdAt: -1 })
      .populate('sourceFileId', 'fileName')
      .populate('author.userId', 'username email')
      .populate('reviewers.userId', 'username email');
    
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Get specific review
 */
exports.getReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    
    const review = await CodeReview.findById(reviewId)
      .populate('sourceFileId')
      .populate('projectId');
    
    if (!review) return res.status(404).json({ message: 'Review not found' });
    
    res.json(review);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Submit review approval/rejection
 */
exports.submitReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { status, comment } = req.body;
    const userId = req.userId;
    
    if (!['approved', 'rejected', 'requested-changes'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    
    const review = await CodeReview.findById(reviewId);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    
    // Find reviewer and update status
    const reviewer = review.reviewers.find(r => r.userId.toString() === userId);
    if (!reviewer) {
      return res.status(403).json({ message: 'Not a reviewer for this PR' });
    }
    
    reviewer.status = status;
    reviewer.comment = comment;
    reviewer.submittedAt = new Date();
    
    // Check if all reviewers approved
    const allApproved = review.reviewers.every(r => r.status === 'approved');
    if (allApproved) {
      review.status = 'approved';
    }
    
    // Check if any rejected
    const anyRejected = review.reviewers.some(r => r.status === 'rejected');
    if (anyRejected) {
      review.status = 'rejected';
    }
    
    await review.save();
    
    res.json({
      message: 'Review submitted',
      review
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Add line comment
 */
exports.addLineComment = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { lineNumber, content, fileId } = req.body;
    const userId = req.userId;
    
    const review = await CodeReview.findById(reviewId);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    
    const lineComment = {
      lineNumber,
      fileId,
      authorId: userId,
      authorName: req.userName || 'Unknown',
      content,
      resolved: false,
      createdAt: new Date(),
      replies: []
    };
    
    review.lineComments.push(lineComment);
    await review.save();
    
    res.status(201).json({
      message: 'Comment added',
      comment: lineComment
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Reply to line comment
 */
exports.replyToComment = async (req, res) => {
  try {
    const { reviewId, commentId } = req.params;
    const { content } = req.body;
    const userId = req.userId;
    
    const review = await CodeReview.findById(reviewId);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    
    const comment = review.lineComments.find(c => c._id.toString() === commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    
    const reply = {
      authorId: userId,
      authorName: req.userName || 'Unknown',
      content,
      createdAt: new Date()
    };
    
    comment.replies.push(reply);
    await review.save();
    
    res.status(201).json({
      message: 'Reply added',
      reply
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Merge pull request
 */
exports.mergePullRequest = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const userId = req.userId;
    
    const review = await CodeReview.findById(reviewId);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    
    if (review.status !== 'approved') {
      return res.status(400).json({ message: 'PR must be approved before merging' });
    }
    
    review.status = 'merged';
    review.mergedBy = {
      userId,
      userName: req.userName || 'Unknown',
      mergedAt: new Date()
    };
    
    await review.save();
    
    res.json({
      message: 'Pull request merged',
      review
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Close pull request
 */
exports.closePullRequest = async (req, res) => {
  try {
    const { reviewId } = req.params;
    
    const review = await CodeReview.findById(reviewId);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    
    review.status = 'closed';
    await review.save();
    
    res.json({
      message: 'Pull request closed',
      review
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Add general comment to PR
 */
exports.addComment = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { content } = req.body;
    const userId = req.userId;
    
    const review = await CodeReview.findById(reviewId);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    
    const comment = {
      authorId: userId,
      authorName: req.userName || 'Unknown',
      content,
      createdAt: new Date()
    };
    
    review.comments.push(comment);
    await review.save();
    
    res.status(201).json({
      message: 'Comment added',
      comment
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = exports;
