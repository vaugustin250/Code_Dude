const express = require('express');
const router = express.Router();
const webhookController = require('../controllers/webhookController');
const authMiddleware = require('../middleware/authMiddleware');

// All routes require authentication
router.use(authMiddleware);

// Create webhook
router.post('/:projectId/webhooks', webhookController.createWebhook);

// List webhooks
router.get('/:projectId/webhooks', webhookController.listWebhooks);

// Get webhook details
router.get('/:projectId/webhooks/:webhookId', webhookController.getWebhook);

// Update webhook
router.put('/:projectId/webhooks/:webhookId', webhookController.updateWebhook);

// Test webhook
router.post('/:projectId/webhooks/:webhookId/test', webhookController.testWebhook);

// Delete webhook
router.delete('/:projectId/webhooks/:webhookId', webhookController.deleteWebhook);

// Get webhook deliveries
router.get('/:projectId/webhooks/:webhookId/deliveries', webhookController.getDeliveries);

// Redeliver webhook
router.post('/:projectId/webhooks/:webhookId/deliveries/:deliveryIndex/redeliver', webhookController.redeliverWebhook);

module.exports = router;
