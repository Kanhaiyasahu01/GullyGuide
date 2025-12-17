const ContributorApplication = require('../models/ContributorApplication');
const User = require('../models/User');

// Apply for verified contributor
const applyForContributor = async (req, res) => {
  try {
    const { reason } = req.body;
    const userId = req.user._id;

    // Check if user already has a pending application
    const existingApplication = await ContributorApplication.findOne({
      userId,
      status: 'pending'
    });

    if (existingApplication) {
      return res.status(400).json({ 
        error: 'You already have a pending application' 
      });
    }

    // Check if user is already a verified contributor or admin
    if (req.user.role === 'verified_contributor' || req.user.role === 'admin') {
      return res.status(400).json({ 
        error: 'You are already a verified contributor or admin' 
      });
    }

    const application = new ContributorApplication({
      userId,
      reason
    });

    await application.save();
    res.status(201).json({ 
      message: 'Application submitted successfully',
      application 
    });
  } catch (error) {
    console.error('applyForContributor error:', error);
    res.status(500).json({ 
      error: 'Failed to submit application', 
      details: error.message 
    });
  }
};

// Get all applications (admin only)
const getApplications = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    
    const applications = await ContributorApplication.find(filter)
      .populate('userId', 'name email role')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    console.error('getApplications error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch applications', 
      details: error.message 
    });
  }
};

// Get user's own application status
const getMyApplication = async (req, res) => {
  try {
    const application = await ContributorApplication.findOne({
      userId: req.user._id
    })
      .sort({ createdAt: -1 })
      .populate('reviewedBy', 'name email');

    res.json(application);
  } catch (error) {
    console.error('getMyApplication error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch application', 
      details: error.message 
    });
  }
};

// Review application (admin only)
const reviewApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body; // 'approve' or 'reject'

    const application = await ContributorApplication.findById(id).populate('userId');

    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }

    if (application.status !== 'pending') {
      return res.status(400).json({ 
        error: 'Application has already been reviewed' 
      });
    }

    // Update application status
    application.status = action === 'approve' ? 'approved' : 'rejected';
    application.reviewedBy = req.user._id;
    application.reviewedAt = new Date();
    await application.save();

    // If approved, update user role
    if (action === 'approve') {
      await User.findByIdAndUpdate(application.userId._id, {
        role: 'verified_contributor'
      });
    }

    res.json({ 
      message: `Application ${action === 'approve' ? 'approved' : 'rejected'} successfully`,
      application 
    });
  } catch (error) {
    console.error('reviewApplication error:', error);
    res.status(500).json({ 
      error: 'Failed to review application', 
      details: error.message 
    });
  }
};

module.exports = {
  applyForContributor,
  getApplications,
  getMyApplication,
  reviewApplication
};
