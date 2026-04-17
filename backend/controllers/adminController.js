const User = require('../models/User');
const News = require('../models/News');
const Job = require('../models/Job');
const Event = require('../models/Event');
const Report = require('../models/Report');
const ContributorApplication = require('../models/ContributorApplication');
const Shop = require('../models/Shop');

// Dashboard - Get statistics
const getDashboard = async (req, res) => {
  try {
    const users = await User.countDocuments();
    const news = await News.countDocuments();
    const jobs = await Job.countDocuments();
    const events = await Event.countDocuments();
    const reports = await Report.countDocuments();
    const pendingApplications = await ContributorApplication.countDocuments({ status: 'pending' });
    res.json({ users, news, jobs, events, reports, pendingApplications });
  } catch (error) {
    console.error('getDashboard error:', error);
    res.status(500).json({ msg: 'Failed to fetch dashboard data', error: error.message });
  }
};

// Get all users
const getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error('getUsers error:', error);
    res.status(500).json({ msg: 'Failed to fetch users', error: error.message });
  }
};

// Manage user (promote/ban)
const manageUser = async (req, res) => {
  try {
    const { action } = req.body;
    const userId = req.params.id;

    if (!userId) {
      return res.status(400).json({ msg: 'User ID is required' });
    }

    if (!['ban', 'promote', 'unban', 'remove'].includes(action)) {
      return res.status(400).json({ msg: 'Invalid action' });
    }

    const currentUser = await User.findById(userId);

    if (!currentUser) {
      return res.status(404).json({ msg: 'User not found' });
    }

    // Update user based on action
    let updateData = {};

    if (action === 'ban') {
      updateData = {
        status: 'banned',
        role: currentUser.role // preserve current role when banning
      };
    } else if (action === 'unban') {
      updateData = {
        status: 'active',
        role: currentUser.role // preserve current role when unbanning
      };
    } else if (action === 'promote') {
      updateData = {
        role: 'verified_contributor',
        status: 'active'
      };
    } else if (action === 'remove') {
      updateData = {
        role: 'normal',
        status: 'active'
      };
    }

    const user = await User.findByIdAndUpdate(userId, updateData, { new: true }).select('-password');
    
    res.json({
      success: true,
      msg: `User ${action}ed successfully`,
      user
    });
  } catch (error) {
    console.error('manageUser error:', error);
    res.status(500).json({ msg: 'Failed to manage user', error: error.message });
  }
};

// Demote verified contributor back to normal user
const removeVerifiedContributor = async (req, res) => {
  try {
    const userId = req.params.id;

    if (!userId) {
      return res.status(400).json({ msg: 'User ID is required' });
    }

    const userToUpdate = await User.findById(userId);

    if (!userToUpdate) {
      return res.status(404).json({ msg: 'User not found' });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { role: 'normal', status: 'active' },
      { new: true }
    ).select('-password');

    res.json({
      success: true,
      msg: 'Verified contributor removed successfully',
      user
    });
  } catch (error) {
    console.error('removeVerifiedContributor error:', error);
    res.status(500).json({ msg: 'Failed to remove verified contributor', error: error.message });
  }
};

// Get pending news
const getPendingNews = async (req, res) => {
  try {
    const news = await News.find({ status: 'pending' }).sort({ createdAt: -1 }).populate('createdBy', 'name');
    res.json(news);
  } catch (error) {
    console.error('getPendingNews error:', error);
    res.status(500).json({ msg: 'Failed to fetch pending news', error: error.message });
  }
};

// Get pending jobs
const getPendingJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ status: 'pending' }).sort({ createdAt: -1 }).populate('postedBy', 'name');
    res.json(jobs);
  } catch (error) {
    console.error('getPendingJobs error:', error);
    res.status(500).json({ msg: 'Failed to fetch pending jobs', error: error.message });
  }
};

// Get pending events
const getPendingEvents = async (req, res) => {
  try {
    const events = await Event.find({ status: 'pending' }).sort({ createdAt: -1 }).populate('postedBy', 'name');
    res.json(events);
  } catch (error) {
    console.error('getPendingEvents error:', error);
    res.status(500).json({ msg: 'Failed to fetch pending events', error: error.message });
  }
};

// Approve news
const approveNews = async (req, res) => {
  try {
    const newsId = req.params.id;

    if (!newsId) {
      return res.status(400).json({ msg: 'News ID is required' });
    }

    const news = await News.findByIdAndUpdate(newsId, { status: 'approved' }, { new: true });

    if (!news) {
      return res.status(404).json({ msg: 'News not found' });
    }

    res.json({
      success: true,
      msg: 'News approved successfully',
      news
    });
  } catch (error) {
    console.error('approveNews error:', error);
    res.status(500).json({ msg: 'Failed to approve news', error: error.message });
  }
};

// Approve job
const approveJob = async (req, res) => {
  try {
    const jobId = req.params.id;

    if (!jobId) {
      return res.status(400).json({ msg: 'Job ID is required' });
    }

    const job = await Job.findByIdAndUpdate(jobId, { status: 'approved' }, { new: true });

    if (!job) {
      return res.status(404).json({ msg: 'Job not found' });
    }

    res.json({
      success: true,
      msg: 'Job approved successfully',
      job
    });
  } catch (error) {
    console.error('approveJob error:', error);
    res.status(500).json({ msg: 'Failed to approve job', error: error.message });
  }
};

// Approve event
const approveEvent = async (req, res) => {
  try {
    const eventId = req.params.id;

    if (!eventId) {
      return res.status(400).json({ msg: 'Event ID is required' });
    }

    const event = await Event.findByIdAndUpdate(eventId, { status: 'approved' }, { new: true });

    if (!event) {
      return res.status(404).json({ msg: 'Event not found' });
    }

    res.json({
      success: true,
      msg: 'Event approved successfully',
      event
    });
  } catch (error) {
    console.error('approveEvent error:', error);
    res.status(500).json({ msg: 'Failed to approve event', error: error.message });
  }
};

// Get all reports
const getReports = async (req, res) => {
  try {
    const reports = await Report.find().sort({ createdAt: -1 }).populate('reportedBy', 'name email');
    res.json(reports);
  } catch (error) {
    console.error('getReports error:', error);
    res.status(500).json({ msg: 'Failed to fetch reports', error: error.message });
  }
};

// Resolve report
const resolveReport = async (req, res) => {
  try {
    const reportId = req.params.id;

    if (!reportId) {
      return res.status(400).json({ msg: 'Report ID is required' });
    }

    const report = await Report.findById(reportId);

    if (!report) {
      return res.status(404).json({ msg: 'Report not found' });
    }

    report.status = 'resolved';
    report.resolvedAt = new Date();
    report.resolvedBy = req.user.id;

    await report.save();

    res.json({
      success: true,
      msg: 'Report resolved successfully',
      report
    });
  } catch (error) {
    console.error('resolveReport error:', error);
    res.status(500).json({ msg: 'Failed to resolve report', error: error.message });
  }
};


// Get pending shops
const getPendingShops = async (req, res) => {
  try {
    const shops = await Shop.find({ status: 'pending' }).sort({ createdAt: -1 }).populate('createdBy', 'name');
    res.json(shops);
  } catch (error) {
    console.error('getPendingShops error:', error);
    res.status(500).json({ msg: 'Failed to fetch pending shops', error: error.message });
  }
};

// Approve shop
const approveShop = async (req, res) => {
  try {
    const shopId = req.params.id;

    if (!shopId) {
      return res.status(400).json({ msg: 'Shop ID is required' });
    }

    const shop = await Shop.findByIdAndUpdate(shopId, { status: 'approved' }, { new: true });

    if (!shop) {
      return res.status(404).json({ msg: 'Shop not found' });
    }

    res.json({
      success: true,
      msg: 'Shop approved successfully',
      shop
    });
  } catch (error) {
    console.error('approveShop error:', error);
    res.status(500).json({ msg: 'Failed to approve shop', error: error.message });
  }
};

module.exports = {
  getDashboard,
  getUsers,
  manageUser,
  getPendingNews,
  getPendingJobs,
  getPendingEvents,
  getPendingShops,
  approveNews,
  approveJob,
  approveEvent,
  approveShop,
  getReports,
  resolveReport,
  removeVerifiedContributor
};