const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema(
  {
    contributorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

// Prevent duplicate votes by the same user for the same contributor
voteSchema.index({ contributorId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model('Vote', voteSchema);
