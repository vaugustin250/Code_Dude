const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { requireProjectRole } = require('../middleware/projectAccess');
const aiController = require('../controllers/aiController');

router.use(authMiddleware);

router.post('/repo-answer', requireProjectRole('viewer'), aiController.repoAnswer);
router.post('/pr-summary', aiController.prSummary);
router.post('/generate-tests', aiController.generateTests);
router.post('/debug', aiController.debugAssist);
router.post('/auto-fix', aiController.autoFix);
router.post('/code-assist', aiController.codeAssist);
router.post('/command', requireProjectRole('editor'), aiController.command);

module.exports = router;
