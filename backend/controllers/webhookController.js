const Webhook = require('../models/Webhook');
const Project = require('../models/Project');
const crypto = require('crypto');
const https = require('https');
const http = require('http');

// CREATE webhook
exports.createWebhook = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { name, description, url, events, secret, headers } = req.body;
    const userId = req.userId;
    const userName = req.headers['x-user-name'] || 'Unknown';

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const hasPermission = project.userId.toString() === userId || 
                          project.members.some(m => m.userId.toString() === userId && m.role === 'admin');
    if (!hasPermission) return res.status(403).json({ message: 'No permission' });

    const webhook = new Webhook({
      projectId,
      name,
      description,
      url,
      events: events || [],
      secret: secret || crypto.randomBytes(32).toString('hex'),
      headers: headers || new Map(),
      createdBy: { userId, userName }
    });

    await webhook.save();

    res.status(201).json({ message: 'Webhook created', webhook });
  } catch (error) {
    console.error('Error creating webhook:', error);
    res.status(500).json({ error: error.message });
  }
};

// LIST webhooks
exports.listWebhooks = async (req, res) => {
  try {
    const { projectId } = req.params;

    const webhooks = await Webhook.find({ projectId })
      .select('-deliveries') // Exclude delivery history in list
      .sort({ createdAt: -1 });

    res.json({ webhooks });
  } catch (error) {
    console.error('Error listing webhooks:', error);
    res.status(500).json({ error: error.message });
  }
};

// GET webhook details
exports.getWebhook = async (req, res) => {
  try {
    const { projectId, webhookId } = req.params;

    const webhook = await Webhook.findOne({ _id: webhookId, projectId });
    if (!webhook) return res.status(404).json({ message: 'Webhook not found' });

    res.json({ webhook });
  } catch (error) {
    console.error('Error getting webhook:', error);
    res.status(500).json({ error: error.message });
  }
};

// UPDATE webhook
exports.updateWebhook = async (req, res) => {
  try {
    const { projectId, webhookId } = req.params;
    const { name, description, url, events, isActive, retryPolicy, headers } = req.body;
    const userId = req.userId;

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const hasPermission = project.userId.toString() === userId || 
                          project.members.some(m => m.userId.toString() === userId && m.role === 'admin');
    if (!hasPermission) return res.status(403).json({ message: 'No permission' });

    const updateData = { updatedAt: new Date() };
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (url !== undefined) updateData.url = url;
    if (events !== undefined) updateData.events = events;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (retryPolicy !== undefined) updateData.retryPolicy = retryPolicy;
    if (headers !== undefined) updateData.headers = headers;

    const webhook = await Webhook.findOneAndUpdate(
      { _id: webhookId, projectId },
      updateData,
      { new: true }
    );

    if (!webhook) return res.status(404).json({ message: 'Webhook not found' });

    res.json({ message: 'Webhook updated', webhook });
  } catch (error) {
    console.error('Error updating webhook:', error);
    res.status(500).json({ error: error.message });
  }
};

// TEST webhook
exports.testWebhook = async (req, res) => {
  try {
    const { projectId, webhookId } = req.params;

    const webhook = await Webhook.findOne({ _id: webhookId, projectId });
    if (!webhook) return res.status(404).json({ message: 'Webhook not found' });

    const testPayload = {
      event: 'test',
      timestamp: new Date(),
      data: { message: 'This is a test webhook' }
    };

    const result = await deliverWebhook(webhook, testPayload);

    res.json({ message: 'Webhook test sent', result });
  } catch (error) {
    console.error('Error testing webhook:', error);
    res.status(500).json({ error: error.message });
  }
};

// DELETE webhook
exports.deleteWebhook = async (req, res) => {
  try {
    const { projectId, webhookId } = req.params;
    const userId = req.userId;

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const hasPermission = project.userId.toString() === userId || 
                          project.members.some(m => m.userId.toString() === userId && m.role === 'admin');
    if (!hasPermission) return res.status(403).json({ message: 'No permission' });

    const webhook = await Webhook.findOneAndDelete({ _id: webhookId, projectId });
    if (!webhook) return res.status(404).json({ message: 'Webhook not found' });

    res.json({ message: 'Webhook deleted' });
  } catch (error) {
    console.error('Error deleting webhook:', error);
    res.status(500).json({ error: error.message });
  }
};

// GET webhook deliveries
exports.getDeliveries = async (req, res) => {
  try {
    const { projectId, webhookId } = req.params;
    const { limit = 20, offset = 0 } = req.query;

    const webhook = await Webhook.findOne({ _id: webhookId, projectId })
      .select('deliveries')
      .slice('deliveries', [parseInt(offset), parseInt(limit)]);

    if (!webhook) return res.status(404).json({ message: 'Webhook not found' });

    res.json({ deliveries: webhook.deliveries });
  } catch (error) {
    console.error('Error getting deliveries:', error);
    res.status(500).json({ error: error.message });
  }
};

// REDELIVER webhook
exports.redeliverWebhook = async (req, res) => {
  try {
    const { projectId, webhookId, deliveryIndex } = req.params;

    const webhook = await Webhook.findOne({ _id: webhookId, projectId });
    if (!webhook) return res.status(404).json({ message: 'Webhook not found' });

    const delivery = webhook.deliveries[deliveryIndex];
    if (!delivery) return res.status(404).json({ message: 'Delivery not found' });

    const result = await deliverWebhook(webhook, delivery.payload, delivery.eventType);

    res.json({ message: 'Webhook redelivered', result });
  } catch (error) {
    console.error('Error redelivering webhook:', error);
    res.status(500).json({ error: error.message });
  }
};

// ===== WEBHOOK DELIVERY SYSTEM =====

// Trigger webhook for an event
async function triggerWebhook(projectId, eventType, eventData) {
  try {
    const webhooks = await Webhook.find({ 
      projectId, 
      isActive: true,
      events: eventType
    });

    for (const webhook of webhooks) {
      const payload = {
        event: eventType,
        timestamp: new Date().toISOString(),
        projectId,
        data: eventData
      };

      await deliverWebhook(webhook, payload, eventType);
    }
  } catch (error) {
    console.error('Error triggering webhooks:', error);
  }
}

// Deliver webhook with retry logic
async function deliverWebhook(webhook, payload, eventType) {
  return new Promise((resolve) => {
    const attemptDelivery = async (retryCount = 0) => {
      try {
        const signature = generateSignature(payload, webhook.secret);
        
        const options = {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-CodeDude-Signature': signature,
            'X-CodeDude-Event': eventType || payload.event,
            'X-CodeDude-Timestamp': new Date().toISOString(),
            ...Object.fromEntries(webhook.headers)
          },
          timeout: 10000
        };

        const requestModule = webhook.url.startsWith('https') ? https : http;
        const request = requestModule.request(webhook.url, options, (response) => {
          let responseData = '';
          response.on('data', chunk => responseData += chunk);
          response.on('end', async () => {
            const delivery = {
              eventId: crypto.randomBytes(8).toString('hex'),
              eventType: eventType || payload.event,
              payload,
              statusCode: response.statusCode,
              response: responseData,
              duration: Date.now() - startTime,
              retryCount,
              timestamp: new Date()
            };

            // Save delivery
            webhook.deliveries.push(delivery);
            if (webhook.deliveries.length > 50) {
              webhook.deliveries = webhook.deliveries.slice(-50); // Keep last 50
            }

            // Update last delivery time
            if (response.statusCode >= 200 && response.statusCode < 300) {
              webhook.lastDeliveredAt = new Date();
              webhook.recentFailures = 0;
            } else {
              webhook.recentFailures = (webhook.recentFailures || 0) + 1;
              // Retry if not successful
              if (retryCount < webhook.retryPolicy.maxRetries) {
                setTimeout(() => attemptDelivery(retryCount + 1), webhook.retryPolicy.retryDelay);
                return;
              }
            }

            await webhook.save();
            resolve(delivery);
          });
        });

        const startTime = Date.now();
        request.on('error', async (error) => {
          if (retryCount < webhook.retryPolicy.maxRetries) {
            setTimeout(() => attemptDelivery(retryCount + 1), webhook.retryPolicy.retryDelay);
          } else {
            webhook.recentFailures = (webhook.recentFailures || 0) + 1;
            await webhook.save();
            resolve({ error: error.message, retryCount });
          }
        });

        request.write(JSON.stringify(payload));
        request.end();
      } catch (error) {
        resolve({ error: error.message });
      }
    };

    attemptDelivery();
  });
}

// Generate HMAC signature
function generateSignature(payload, secret) {
  const message = JSON.stringify(payload);
  return crypto
    .createHmac('sha256', secret)
    .update(message)
    .digest('hex');
}

module.exports = {
  createWebhook: exports.createWebhook,
  listWebhooks: exports.listWebhooks,
  getWebhook: exports.getWebhook,
  updateWebhook: exports.updateWebhook,
  testWebhook: exports.testWebhook,
  deleteWebhook: exports.deleteWebhook,
  getDeliveries: exports.getDeliveries,
  redeliverWebhook: exports.redeliverWebhook,
  triggerWebhook
};
