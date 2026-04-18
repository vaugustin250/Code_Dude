const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    sender: {
      type: String,
      enum: ['user', 'ai'],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    codeSnippet: {
      language: String,
      code: String,
    },
    isEdited: {
      type: Boolean,
      default: false,
    },
    reactions: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Message', messageSchema);
