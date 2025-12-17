const mongoose = require('mongoose');
const placeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  coordinates: { type: [Number], required: true }, // [lng, lat]
  category: { type: String, required: true },
  images: [{ type: String }] // Cloudinary URLs
});
module.exports = mongoose.model('Place', placeSchema);