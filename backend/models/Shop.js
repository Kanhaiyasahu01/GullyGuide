const mongoose = require('mongoose');

const shopSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  },
  category: { type: String, required: true }, // grocery, clothing, electronics, etc.
  phone: { type: String },
  address: { type: String, required: true },
  timing: { type: String }, // opening/closing hours
  rating: { type: Number, default: 0, min: 0, max: 5 },
  images: [{ type: String }], // Cloudinary URLs
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

// Create geospatial index for location-based queries
shopSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Shop', shopSchema);
