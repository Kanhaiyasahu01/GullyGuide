// controllers/applicationsController.js
const Application = require('../models/Application');
const Job = require('../models/Job');
const Notification = require('../models/Notification');
const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const isCloudinaryConfigured = !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

const submitApplication = async (req, res) => {
  try {
    console.log('=== submitApplication called ===');
    console.log('Body:', req.body);
    console.log('File:', req.file ? { fieldname: req.file.fieldname, originalname: req.file.originalname, size: req.file.size } : 'No file');
    console.log('User:', req.user ? { _id: req.user._id, name: req.user.name } : 'No user');

    // Check if multer rejected the file
    if (!req.file) {
      console.log('No file uploaded');
      return res.status(400).json({ error: 'CV file is required. Only PDF, DOC, DOCX are allowed.' });
    }

    const { jobId, name, dateOfBirth, address, email, phone, coverLetter } = req.body;
    
    // Validate required fields
    if (!jobId) {
      return res.status(400).json({ error: 'Job ID is required' });
    }
    if (!name || !dateOfBirth || !address || !email) {
      return res.status(400).json({ error: 'Missing required fields: name, dateOfBirth, address, email' });
    }

    console.log('Validation passed, finding job:', jobId);
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    console.log('Job found:', job.title);

    // Check if user already applied
    const existingApp = await Application.findOne({ jobId, applicantId: req.user._id });
    if (existingApp) {
      return res.status(400).json({ error: 'You have already applied for this job' });
    }

    let cvPath = '';
    const localPath = req.file.path;
    console.log('Processing CV file:', localPath);
    
    if (isCloudinaryConfigured) {
      console.log('Uploading to Cloudinary...');
      const result = await cloudinary.uploader.upload(localPath, {
        folder: 'job_applications',
        resource_type: 'auto'
      });
      cvPath = result.secure_url;
      console.log('Cloudinary upload success:', cvPath);
      try { fs.unlinkSync(localPath); } catch (e) { console.warn('Failed to delete temp file'); }
    } else {
      cvPath = `/uploads/${path.basename(localPath)}`;
      console.log('Using local upload path:', cvPath);
    }

    // Create application
    const application = new Application({
      jobId,
      applicantId: req.user._id,
      name,
      dateOfBirth,
      address,
      email,
      phone,
      cv: cvPath,
      coverLetter
    });

    await application.save();
    console.log('Application saved:', application._id);

    // Add to job applicants
    if (!job.applicants) job.applicants = [];
    if (!job.applicants.includes(req.user._id)) {
      job.applicants.push(req.user._id);
      await job.save();
      console.log('Job applicants list updated');
    }

    // Create notification for job poster
    await Notification.create({
      recipientId: job.postedBy,
      applicantId: req.user._id,
      jobId: job._id,
      applicationId: application._id,
      type: 'job_application'
    });
    console.log('Notification created for job poster');

    res.status(201).json({ msg: 'Application submitted successfully', application });
  } catch (error) {
    console.error('=== submitApplication ERROR ===');
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    if (req.file && fs.existsSync(req.file.path)) {
      try { fs.unlinkSync(req.file.path); } catch (e) {}
    }
    res.status(500).json({ error: 'Failed to submit application', details: error.message });
  }
};

const getApplications = async (req, res) => {
  try {
    // Get all jobs posted by this user
    const jobs = await Job.find({ postedBy: req.user._id });
    const jobIds = jobs.map(j => j._id);

    // Get all applications for these jobs
    const applications = await Application.find({ jobId: { $in: jobIds } })
      .populate('applicantId', 'name email')
      .populate('jobId', 'title company');

    res.json(applications);
  } catch (error) {
    console.error('getApplications error:', error);
    res.status(500).json({ error: 'Failed to fetch applications', details: error.message });
  }
};

const getApplicationDetail = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('applicantId', 'name email')
      .populate('jobId', 'title company');

    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    // Verify the user is the job poster
    const job = await Job.findById(application.jobId);
    if (job.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    res.json(application);
  } catch (error) {
    console.error('getApplicationDetail error:', error);
    res.status(500).json({ error: 'Failed to fetch application', details: error.message });
  }
};

module.exports = { submitApplication, getApplications, getApplicationDetail };
