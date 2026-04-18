const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const passport = require('passport');

// Public routes
router.post('/signup', authController.signup);
router.post('/login', authController.login);

// OAuth routes
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'], session: false }));
router.get(
	'/google/callback',
	passport.authenticate('google', { session: false, failureRedirect: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/login?oauth=failed` }),
	authController.oauthSuccess
);

router.get('/github', passport.authenticate('github', { scope: ['user:email'], session: false }));
router.get(
	'/github/callback',
	passport.authenticate('github', { session: false, failureRedirect: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/login?oauth=failed` }),
	authController.oauthSuccess
);

// Protected routes
router.get('/profile', authMiddleware, authController.getProfile);
router.put('/profile', authMiddleware, authController.updateProfile);

module.exports = router;
