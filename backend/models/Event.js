const mongoose = require('mongoose');
const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  date: { type: Date, required: true },
  location: { type: String, required: true },
  latitude: { type: Number },
  longitude: { type: Number },
  organizer: { type: String, required: true },
  registrationLink: { type: String },
  image: { type: String }, // Cloudinary URL
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  registrants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' }
});
module.exports = mongoose.model('Event', eventSchema);