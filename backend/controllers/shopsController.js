const Shop = require('../models/Shop');
const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

cloudinary.config({ 
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
  api_key: process.env.CLOUDINARY_API_KEY, 
  api_secret: process.env.CLOUDINARY_API_SECRET 
});

const isCloudinaryConfigured = !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

const getShops = async (req, res) => {
  try {
    const shops = await Shop.find({ status: 'approved' }).populate('createdBy', 'name');
    res.json(shops);
  } catch (error) {
    console.error('getShops error:', error);
    res.status(500).json({ error: 'Failed to fetch shops' });
  }
};

const getShopsNearMe = async (req, res) => {
  try {
    const { lng, lat, maxDistance = 5000 } = req.query; // maxDistance in meters
    
    if (!lng || !lat) {
      return res.status(400).json({ error: 'Latitude and longitude are required' });
    }

    const shops = await Shop.find({
      status: 'approved',
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: parseInt(maxDistance)
        }
      }
    }).populate('createdBy', 'name');

    res.json(shops);
  } catch (error) {
    console.error('getShopsNearMe error:', error);
    res.status(500).json({ error: 'Failed to fetch nearby shops', details: error.message });
  }
};

const getShopsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const shops = await Shop.find({ category, status: 'approved' }).populate('createdBy', 'name');
    res.json(shops);
  } catch (error) {
    console.error('getShopsByCategory error:', error);
    res.status(500).json({ error: 'Failed to fetch shops by category' });
  }
};

const addShop = async (req, res) => {
  try {
    const { name, description, coordinates, category, phone, address, timing } = req.body;
    let images = [];
    
    if (req.files && req.files.length > 0) {
      if (isCloudinaryConfigured) {
        console.log('Uploading shop images to Cloudinary...');
        const folderName = process.env.FOLDER_NAME || 'shops';
        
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
        images = req.files.map(file => `/uploads/${path.basename(file.path)}`);
      }
    }
    
    // coordinates should be [lng, lat]
    const parsedCoords = typeof coordinates === 'string' ? JSON.parse(coordinates) : coordinates;
const location = {
  type: 'Point',
  coordinates: parsedCoords  // must be [lng, lat]
};
    
    const shop = new Shop({ 
      name, 
      description, 
      location,
      category, 
      phone, 
      address, 
      timing, 
      images,
      createdBy: req.user._id,
      status: 'pending'
    });
    await shop.save();
    res.status(201).json(shop);
  } catch (error) {
    console.error('addShop error:', error);
    res.status(500).json({ error: 'Failed to add shop', details: error.message });
  }
};

const updateShop = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, coordinates, category, phone, address, timing, rating } = req.body;
    
    const updateData = { 
      name, 
      description, 
      category, 
      phone, 
      address, 
      timing, 
      rating 
    };
    
    // If coordinates are provided, update location
    if (coordinates) {
      updateData.location = {
        type: 'Point',
        coordinates: coordinates
      };
    }
    
    const shop = await Shop.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    );

    if (!shop) {
      return res.status(404).json({ error: 'Shop not found' });
    }

    res.json(shop);
  } catch (error) {
    console.error('updateShop error:', error);
    res.status(500).json({ error: 'Failed to update shop', details: error.message });
  }
};

const deleteShop = async (req, res) => {
  try {
    const { id } = req.params;
    const shop = await Shop.findByIdAndDelete(id);

    if (!shop) {
      return res.status(404).json({ error: 'Shop not found' });
    }

    res.json({ message: 'Shop deleted successfully' });
  } catch (error) {
    console.error('deleteShop error:', error);
    res.status(500).json({ error: 'Failed to delete shop', details: error.message });
  }
};

const approveShop = async (req, res) => {
  try {
    const shop = await Shop.findByIdAndUpdate(req.params.id, { status: 'approved' }, { new: true });
    if (!shop) {
      return res.status(404).json({ error: 'Shop not found' });
    }
    res.json(shop);
  } catch (error) {
    console.error('approveShop error:', error);
    res.status(500).json({ error: 'Failed to approve shop', details: error.message });
  }
};

module.exports = { 
  getShops, 
  getShopsNearMe, 
  getShopsByCategory, 
  addShop, 
  updateShop, 
  deleteShop,
  approveShop
};
