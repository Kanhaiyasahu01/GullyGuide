// controllers/newsController.js (DEBUG VERSION - paste over your existing file)
const News = require('../models/News');
const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const isCloudinaryConfigured = !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

const getNews = async (req, res) => {
  try {
    const news = await News.find().sort({ createdAt: -1 }).populate('createdBy', 'name');
    res.json(news);
  } catch (error) {
    console.error('getNews error:', error);
    res.status(500).json({ error: 'Failed to fetch news', details: error.message });
  }
};

const addNews = async (req, res) => {
  try {
    console.log('--- addNews called ---');
    console.log('req.body:', req.body);
    console.log('req.file:', req.file);

    const { title, content, category } = req.body;
    let image = '';

    if (req.file) {
      const localPath = req.file.path;
      console.log('Local uploaded file path:', localPath);

      if (isCloudinaryConfigured) {
        console.log('Uploading to Cloudinary...');
        const folderName = process.env.FOLDER_NAME || 'news';
        const result = await cloudinary.uploader.upload(localPath, { 
          folder: folderName,
          resource_type: 'auto'
        });
        image = result.secure_url;
        console.log('Cloudinary upload successful:', image);
        // cleanup local
        try { fs.unlinkSync(localPath); } catch (e) { console.warn('unlink after cloud upload failed', e); }
      } else {
        image = `/uploads/${path.basename(localPath)}`;
        console.warn('Cloudinary not configured. Using local image path:', image);
      }
    }

    const news = new News({
      title,
      content,
      image,
      category,
      createdBy: req.user?._id,
      status: (req.user?.role === 'admin' || req.user?.role === 'verified_contributor') ? 'approved' : 'pending'
    });

    await news.save();
    console.log('News saved:', news._id);
    return res.status(201).json(news);
  } catch (error) {
    // log full error and return stack for debugging
    console.error('addNews error (full):', error && error.stack ? error.stack : error);
    // try to remove temp file if multer created one
    try {
      if (req?.file?.path && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
        console.log('Removed temp file after error:', req.file.path);
      }
    } catch (unlinkErr) {
      console.warn('Failed to remove temp file in catch:', unlinkErr);
    }
    // Return a helpful error (DEV ONLY)
    return res.status(500).json({ error: 'Failed to add news', details: error.message, stack: error.stack });
  }
};

const approveNews = async (req, res) => {
  try {
    const news = await News.findByIdAndUpdate(req.params.id, { status: 'approved' }, { new: true });
    res.json(news);
  } catch (error) {
    console.error('approveNews error:', error);
    res.status(500).json({ error: 'Failed to approve news', details: error.message });
  }
};

module.exports = { getNews, addNews, approveNews };
