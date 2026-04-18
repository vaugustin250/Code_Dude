/**
 * Code Review Routes
 */

const express = require('express');
const router = express.Router();
const codeReviewController = require('../controllers/codeReviewController');
const authMiddleware = require('../middleware/authMiddleware');
const { requirePermission, auditLog } = require('../middleware/rbac');

// All routes require authentication
router.use(authMiddleware);

/**
 * @route   POST /api/reviews/:projectId/create
 * @desc    Create code review
 * @access  Private
 */
router.post(
  '/:projectId/create',
  requirePermission('create_commits'),
  auditLog('CREATE_REVIEW'),
  codeReviewController.createReview
);

/**
 * @route   GET /api/reviews/:projectId
 * @desc    Get all reviews for project
 * @access  Private
 */
router.get(
  '/:projectId',
  requirePermission('view_project'),
  codeReviewController.getProjectReviews
);

/**
 * @route   GET /api/reviews/review/:reviewId
 * @desc    Get specific review
 * @access  Private
 */
router.get(
  '/review/:reviewId',
  codeReviewController.getReview
);

/**
 * @route   POST /api/reviews/:reviewId/submit
 * @desc    Submit review approval/rejection
 * @access  Private
 */
router.post(
  '/:reviewId/submit',
  auditLog('SUBMIT_REVIEW'),
  codeReviewController.submitReview
);

/**
 * @route   POST /api/reviews/:reviewId/comment
 * @desc    Add line comment
 * @access  Private
 */
router.post(
  '/:reviewId/comment',
  auditLog('ADD_COMMENT'),
  codeReviewController.addLineComment
);

/**
 * @route   POST /api/reviews/:reviewId/:commentId/reply
 * @desc    Reply to comment
 * @access  Private
 */
router.post(
  '/:reviewId/:commentId/reply',
  auditLog('REPLY_COMMENT'),
  codeReviewController.replyToComment
);

/**
 * @route   POST /api/reviews/:reviewId/merge
 * @desc    Merge pull request
 * @access  Private
 */
router.post(
  '/:reviewId/merge',
  requirePermission('edit_project'),
  auditLog('MERGE_PR'),
  codeReviewController.mergePullRequest
);

/**
 * @route   POST /api/reviews/:reviewId/close
 * @desc    Close pull request
 * @access  Private
 */
router.post(
  '/:reviewId/close',
  auditLog('CLOSE_PR'),
  codeReviewController.closePullRequest
);

/**
 * @route   POST /api/reviews/:reviewId/general-comment
 * @desc    Add general comment to PR
 * @access  Private
 */
router.post(
  '/:reviewId/general-comment',
  auditLog('ADD_PR_COMMENT'),
  codeReviewController.addComment
);

module.exports = router;
