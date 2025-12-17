const Place = require('../models/Place');
const cloudinary = require('cloudinary').v2;
const fs = require('fs');

cloudinary.config({ 
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
  api_key: process.env.CLOUDINARY_API_KEY, 
  api_secret: process.env.CLOUDINARY_API_SECRET 
});

const isCloudinaryConfigured = !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

const getPlaces = async (req, res) => {
  const places = await Place.find();
  res.json(places);
};

const addPlace = async (req, res) => {
  try {
    const { name, description, coordinates, category } = req.body;
    let images = [];
    
    if (req.files && req.files.length > 0) {
      if (isCloudinaryConfigured) {
        console.log('Uploading place images to Cloudinary...');
        const folderName = process.env.FOLDER_NAME || 'places';
        
        for (const file of req.files) {
          const result = await cloudinary.uploader.upload(file.path, {
            folder: folderName,
            resource_type: 'auto'
          });
          images.push(result.secure_url);
          // cleanup local
          try { fs.unlinkSync(file.path); } catch (e) { console.warn('unlink failed', e); }
        }
        console.log('Cloudinary uploads successful:', images.length, 'images');
      } else {
        console.warn('Cloudinary not configured. Using local paths.');
        images = req.files.map(file => `/uploads/${file.filename}`);
      }
    }
    
    const place = new Place({ name, description, coordinates, category, images });
    await place.save();
    res.status(201).json(place);
  } catch (error) {
    console.error('addPlace error:', error);
    res.status(500).json({ error: 'Failed to add place', details: error.message });
  }
};

module.exports = { getPlaces, addPlace };