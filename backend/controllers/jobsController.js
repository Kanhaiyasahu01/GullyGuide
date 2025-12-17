// controllers/jobsController.js
const Job = require('../models/Job');
const path = require('path');
const fs = require('fs');
const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const isCloudinaryConfigured = !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

const getJobs = async (req, res) => {
  const { category, minSalary, maxSalary, company } = req.query;
  let filter = { status: 'approved' };
  if (category) filter.category = category;
  if (minSalary) filter.salary = { $gte: minSalary };
  if (maxSalary) filter.salary = { ...filter.salary, $lte: maxSalary };
  if (company) filter.company = new RegExp(company, 'i');
  const jobs = await Job.find(filter).populate('postedBy', 'name');
  res.json(jobs);
};

const addJob = async (req, res) => {
  try {
    const { title, company, salary, description, location, expiresAt } = req.body;

    const jobData = {
      title,
      company,
      salary,
      description,
      location,
      postedBy: req.user._id,
      expiresAt,
      status: (req.user.role === 'admin' || req.user.role === 'verified_contributor') ? 'approved' : 'pending'
    };

    // If a file was uploaded by multer
    if (req.file) {
      const localPath = req.file.path;
      console.log('Local uploaded file path:', localPath);

      if (isCloudinaryConfigured) {
        console.log('Uploading job image to Cloudinary...');
        const folderName = process.env.FOLDER_NAME || 'jobs';
        const result = await cloudinary.uploader.upload(localPath, { 
          folder: folderName,
          resource_type: 'auto'
        });
        jobData.image = result.secure_url;
        console.log('Cloudinary upload successful:', jobData.image);
        // cleanup local
        try { fs.unlinkSync(localPath); } catch (e) { console.warn('unlink after cloud upload failed', e); }
      } else {
        jobData.image = `/uploads/${path.basename(localPath)}`;
        console.warn('Cloudinary not configured. Using local image path:', jobData.image);
      }
    }

    const job = new Job(jobData);
    await job.save();
    res.status(201).json(job);
  } catch (err) {
    console.error('addJob error:', err);
    res.status(500).json({ success: false, message: err.message || 'Server error' });
  }
};

const approveJob = async (req, res) => {
  const job = await Job.findByIdAndUpdate(req.params.id, { status: 'approved' });
  res.json(job);
};

const applyJob = async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job.applicants) job.applicants = [];
  job.applicants.push(req.user._id);
  await job.save();
  res.json({ msg: 'Applied successfully' });
};

module.exports = { getJobs, addJob, approveJob, applyJob };
