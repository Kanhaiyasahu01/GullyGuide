// controllers/jobsController.js
const Job = require('../models/Job');
const Notification = require('../models/Notification');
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
  try {
    const { category, minSalary, maxSalary, company } = req.query;
    let filter = { status: 'approved' };
    if (category) filter.category = category;
    if (minSalary) filter.salary = { $gte: minSalary };
    if (maxSalary) filter.salary = { ...filter.salary, $lte: maxSalary };
    if (company) filter.company = new RegExp(company, 'i');
    const jobs = await Job.find(filter)
      .populate('postedBy', 'name')
      .populate('applicants', '_id email name');
    res.json(jobs);
  } catch (error) {
    console.error('getJobs error:', error);
    res.status(500).json({ error: 'Failed to fetch jobs', details: error.message });
  }
};

const addJob = async (req, res) => {
  try {
    const { title, company, salary, description, location, latitude, longitude, expiresAt } = req.body;

    const jobData = {
      title,
      company,
      salary,
      description,
      location,
      latitude: latitude ? Number(latitude) : null,
      longitude: longitude ? Number(longitude) : null,
      postedBy: req.user._id,
      expiresAt,
      status: req.user.role === 'admin' ? 'approved' : 'pending'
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
  try {
    const job = await Job.findByIdAndUpdate(req.params.id, { status: 'approved' }, { new: true });
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    res.json(job);
  } catch (error) {
    console.error('approveJob error:', error);
    res.status(500).json({ error: 'Failed to approve job', details: error.message });
  }
};

const applyJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    // Check if user has already applied
    if (job.applicants && job.applicants.includes(req.user._id)) {
      return res.status(400).json({ msg: 'You have already applied for this job' });
    }
    
    if (!job.applicants) job.applicants = [];
    job.applicants.push(req.user._id);
    await job.save();

    // Create notification for job poster
    await Notification.create({
      recipientId: job.postedBy,
      applicantId: req.user._id,
      jobId: job._id,
      type: 'job_application'
    });

    res.json({ msg: 'Applied successfully' });
  } catch (error) {
    console.error('applyJob error:', error);
    res.status(500).json({ error: 'Failed to apply for job', details: error.message });
  }
};

module.exports = { getJobs, addJob, approveJob, applyJob };
