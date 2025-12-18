const Event = require('../models/Event');
const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const isCloudinaryConfigured = !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

const getEvents = async (req, res) => {
  const events = await Event.find({ status: 'approved' }).populate('postedBy', 'name');
  res.json(events);
};

const addEvent = async (req, res) => {
  try {
    console.log('--- addEvent called ---');
    console.log('req.body:', req.body);
    console.log('req.file:', req.file);
    
    const { title, description, date, location, organizer, registrationLink } = req.body;
    
    // Validate required fields
    if (!title || !description || !date || !location || !organizer) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        received: { title, description, date, location, organizer }
      });
    }
    
    const status = (req.user.role === 'admin' || req.user.role === 'verified_contributor') ? 'approved' : 'pending';
    
    let image = '';
    
    if (req.file) {
      const localPath = req.file.path;
      console.log('Local uploaded file path:', localPath);

      if (isCloudinaryConfigured) {
        console.log('Uploading event image to Cloudinary...');
        const folderName = process.env.FOLDER_NAME || 'events';
        const result = await cloudinary.uploader.upload(localPath, { 
          folder: folderName,
          resource_type: 'auto'
        });
        image = result.secure_url;
        console.log('Cloudinary upload successful:', image);
        try { fs.unlinkSync(localPath); } catch (e) { console.warn('unlink after cloud upload failed', e); }
      } else {
        image = `/uploads/${path.basename(localPath)}`;
        console.warn('Cloudinary not configured. Using local image path:', image);
      }
    }
    
    const event = new Event({ 
      title, 
      description, 
      date, 
      location, 
      organizer, 
      registrationLink, 
      image,
      postedBy: req.user._id, 
      status 
    });
    
    await event.save();
    res.status(201).json(event);
  } catch (error) {
    console.error('addEvent error:', error);
    res.status(500).json({ error: 'Failed to add event', details: error.message });
  }
};

const approveEvent = async (req, res) => {
  const event = await Event.findByIdAndUpdate(req.params.id, { status: 'approved' });
  res.json(event);
};

module.exports = { getEvents, addEvent, approveEvent };