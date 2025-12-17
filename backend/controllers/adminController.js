const User = require('../models/User');
const News = require('../models/News');
const Job = require('../models/Job');
const Event = require('../models/Event');
const Report = require('../models/Report');
const ContributorApplication = require('../models/ContributorApplication');

const getDashboard = async (req, res) => {
  const users = await User.countDocuments();
  const news = await News.countDocuments();
  const jobs = await Job.countDocuments();
  const events = await Event.countDocuments();
  const reports = await Report.countDocuments();
  const pendingApplications = await ContributorApplication.countDocuments({ status: 'pending' });
  res.json({ users, news, jobs, events, reports, pendingApplications });
};

const manageUser = async (req, res) => {
  const { action } = req.body; // e.g., 'ban', 'promote'
  const user = await User.findByIdAndUpdate(req.params.id, { status: action === 'ban' ? 'banned' : 'active', role: action === 'promote' ? 'verified_contributor' : user.role });
  res.json(user);
};

module.exports = { getDashboard, manageUser };