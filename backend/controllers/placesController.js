const Place = require('../models/Place');
const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

cloudinary.config({ 
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
  api_key: process.env.CLOUDINARY_API_KEY, 
  api_secret: process.env.CLOUDINARY_API_SECRET 
});

const isCloudinaryConfigured = !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

// ✅ Get all approved places (public view)
const getPlaces = async (req, res) => {
  try {
    const places = await Place.find({ status: 'approved' })
      .populate('createdBy', 'name email role')
      .sort({ createdAt: -1 });
    res.json(places);
  } catch (error) {
    console.error('getPlaces error:', error);
    res.status(500).json({ error: 'Failed to fetch places', details: error.message });
  }
};

// ✅ Get all pending places (admin only)
const getPendingPlaces = async (req, res) => {
  try {
    const places = await Place.find({ status: 'pending' })
      .populate('createdBy', 'name email role')
      .sort({ createdAt: -1 });
    res.json(places);
  } catch (error) {
    console.error('getPendingPlaces error:', error);
    res.status(500).json({ error: 'Failed to fetch pending places', details: error.message });
  }
};

// ✅ Add a new place (contributor or admin)
const addPlace = async (req, res) => {
  try {
    let { name, description, coordinates, category } = req.body;
    const userId = req.user._id;
    const userRole = req.user.role;

    // Parse coordinates if it's a JSON string (from FormData)
    if (typeof coordinates === 'string') {
      try {
        coordinates = JSON.parse(coordinates);
      } catch (e) {
        return res.status(400).json({ error: 'Invalid coordinates format. Expected [lng, lat]' });
      }
    }

    // Validate coordinates
    if (!coordinates || !Array.isArray(coordinates) || coordinates.length !== 2) {
      return res.status(400).json({ error: 'Invalid coordinates format. Expected [lng, lat]' });
    }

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
          try { fs.unlinkSync(file.path); } catch (e) { console.warn('unlink failed', e); }
        }
        console.log('Cloudinary uploads successful:', images.length, 'images');
      } else {
        console.warn('Cloudinary not configured. Using local paths.');
        images = req.files.map(file => `/uploads/${path.basename(file.path)}`);
      }
    }
    
    const place = new Place({ 
      name, 
      description, 
      coordinates, 
      category, 
      images,
      createdBy: userId,
      createdByRole: userRole,
      status: userRole === 'admin' ? 'approved' : 'pending'
    });
    
    await place.save();
    await place.populate('createdBy', 'name email role');
    
    res.status(201).json(place);
  } catch (error) {
    console.error('addPlace error:', error);
    res.status(500).json({ error: 'Failed to add place', details: error.message });
  }
};

// ✅ Add feedback or suggestion to a place
const addPlaceFeedback = async (req, res) => {
  try {
    const { id } = req.params;
    const { type, message } = req.body;
    const userId = req.user._id;
    const userName = req.user.name || 'Anonymous';

    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message is required' });
    }

    if (!['comment', 'suggestion'].includes(type)) {
      return res.status(400).json({ error: 'Feedback type must be comment or suggestion' });
    }

    const place = await Place.findById(id);
    if (!place) {
      return res.status(404).json({ error: 'Place not found' });
    }

    place.feedback = place.feedback || [];
    place.feedback.push({
      user: userId,
      name: userName,
      type,
      message: message.trim()
    });

    await place.save();
    await place.populate('createdBy', 'name email role');

    res.json(place);
  } catch (error) {
    console.error('addPlaceFeedback error:', error);
    res.status(500).json({ error: 'Failed to add feedback', details: error.message });
  }
};

// ✅ Update a place (creator or admin)
const updatePlace = async (req, res) => {
  try {
    const { id } = req.params;
    let { name, description, coordinates, category } = req.body;
    const userId = req.user._id;
    const userRole = req.user.role;

    // Parse coordinates if it's a JSON string (from FormData)
    if (coordinates && typeof coordinates === 'string') {
      try {
        coordinates = JSON.parse(coordinates);
      } catch (e) {
        return res.status(400).json({ error: 'Invalid coordinates format. Expected [lng, lat]' });
      }
    }

    // Validate coordinates if provided
    if (coordinates && (!Array.isArray(coordinates) || coordinates.length !== 2)) {
      return res.status(400).json({ error: 'Invalid coordinates format. Expected [lng, lat]' });
    }

    // Find place
    const place = await Place.findById(id);
    if (!place) {
      return res.status(404).json({ error: 'Place not found' });
    }

    // Check authorization (creator or admin)
    if (place.createdBy.toString() !== userId.toString() && userRole !== 'admin') {
      return res.status(403).json({ error: 'You are not authorized to update this place' });
    }

    // Update fields
    if (name) place.name = name;
    if (description) place.description = description;
    if (coordinates) place.coordinates = coordinates;
    if (category) place.category = category;
    place.updatedAt = new Date();

    await place.save();
    await place.populate('createdBy', 'name email role');

    res.json(place);
  } catch (error) {
    console.error('updatePlace error:', error);
    res.status(500).json({ error: 'Failed to update place', details: error.message });
  }
};

// ✅ Delete a place (creator or admin)
const deletePlace = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const userRole = req.user.role;

    // Find place
    const place = await Place.findById(id);
    if (!place) {
      return res.status(404).json({ error: 'Place not found' });
    }

    // Check authorization
    if (place.createdBy.toString() !== userId.toString() && userRole !== 'admin') {
      return res.status(403).json({ error: 'You are not authorized to delete this place' });
    }

    // Clean up Cloudinary images
    if (place.images && place.images.length > 0 && isCloudinaryConfigured) {
      for (const imageUrl of place.images) {
        try {
          const publicId = imageUrl.split('/').pop().split('.')[0];
          await cloudinary.uploader.destroy(`places/${publicId}`);
        } catch (e) {
          console.warn('Cloudinary delete failed:', e);
        }
      }
    }

    await Place.findByIdAndDelete(id);
    res.json({ message: 'Place deleted successfully' });
  } catch (error) {
    console.error('deletePlace error:', error);
    res.status(500).json({ error: 'Failed to delete place', details: error.message });
  }
};

// ✅ Approve a place (admin only)
const approvePlace = async (req, res) => {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;

    const place = await Place.findByIdAndUpdate(
      id,
      { 
        status: 'approved',
        rejectionReason: null,
        updatedAt: new Date()
      },
      { new: true }
    ).populate('createdBy', 'name email role');

    if (!place) {
      return res.status(404).json({ error: 'Place not found' });
    }

    res.json(place);
  } catch (error) {
    console.error('approvePlace error:', error);
    res.status(500).json({ error: 'Failed to approve place', details: error.message });
  }
};

// ✅ Reject a place (admin only)
const rejectPlace = async (req, res) => {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;

    if (!rejectionReason) {
      return res.status(400).json({ error: 'Rejection reason is required' });
    }

    const place = await Place.findByIdAndUpdate(
      id,
      { 
        status: 'rejected',
        rejectionReason,
        updatedAt: new Date()
      },
      { new: true }
    ).populate('createdBy', 'name email role');

    if (!place) {
      return res.status(404).json({ error: 'Place not found' });
    }

    res.json(place);
  } catch (error) {
    console.error('rejectPlace error:', error);
    res.status(500).json({ error: 'Failed to reject place', details: error.message });
  }
};

module.exports = { getPlaces, getPendingPlaces, addPlace, addPlaceFeedback, updatePlace, deletePlace, approvePlace, rejectPlace };