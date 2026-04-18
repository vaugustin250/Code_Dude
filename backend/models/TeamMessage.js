const mongoose = require('mongoose');

const teamMessageSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true,
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    senderName: {
      type: String,
      required: true,
    },
    senderEmail: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    // Optional: Support file attachments in future
    attachments: [{
      fileName: String,
      fileUrl: String,
      fileSize: Number,
    }],
    // For threaded conversations
    replyTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TeamMessage',
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('TeamMessage', teamMessageSchema);
