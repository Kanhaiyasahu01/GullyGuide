const mongoose = require('mongoose');

const placeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  coordinates: { type: [Number], required: true }, // [lng, lat]
  category: { type: String, required: true },
  images: [{ type: String }], // Cloudinary URLs
  
  // Role-based tracking
  createdBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: true 
  },
  createdByRole: { 
    type: String, 
    enum: ['admin', 'verified_contributor', 'normal'], 
    required: true 
  },
  
  // Approval workflow for contributor submissions
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: function() {
      // Admin posts are immediately approved, contributor posts are pending
      return this.createdByRole === 'admin' ? 'approved' : 'pending';
    }
  },
  
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
  updatedAt: { 
    type: Date, 
    default: Date.now 
  },
  
  // Admin notes for rejection
  rejectionReason: String,
  
  // Community feedback and improvement suggestions
  feedback: [
    {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      name: String,
      type: {
        type: String,
        enum: ['comment', 'suggestion'],
        default: 'comment'
      },
      message: String,
      createdAt: {
        type: Date,
        default: Date.now
      }
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model('Place', placeSchema);