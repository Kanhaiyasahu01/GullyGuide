const Report = require('../models/Report');

const addReport = async (req, res) => {
  const { itemId, itemType, reason } = req.body;
  const report = new Report({ itemId, itemType, reportedBy: req.user._id, reason });
  await report.save();
  res.status(201).json(report);
};

const getReports = async (req, res) => {
  const reports = await Report.find({ status: 'pending' }).populate('reportedBy', 'name');
  res.json(reports);
};

const resolveReport = async (req, res) => {
  const report = await Report.findByIdAndUpdate(req.params.id, { status: 'resolved' });
  // Optionally, delete the reported item based on itemType
  res.json(report);
};

module.exports = { addReport, getReports, resolveReport };