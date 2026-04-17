const Report = require('../models/Report');

const addReport = async (req, res) => {
  try {
    const { itemId, itemType, reason } = req.body;
    const report = new Report({ itemId, itemType, reportedBy: req.user._id, reason });
    await report.save();
    res.status(201).json(report);
  } catch (error) {
    console.error('addReport error:', error);
    res.status(500).json({ error: 'Failed to add report', details: error.message });
  }
};

const getReports = async (req, res) => {
  try {
    const reports = await Report.find({ status: 'pending' }).populate('reportedBy', 'name');
    res.json(reports);
  } catch (error) {
    console.error('getReports error:', error);
    res.status(500).json({ error: 'Failed to fetch reports', details: error.message });
  }
};

const resolveReport = async (req, res) => {
  try {
    const report = await Report.findByIdAndUpdate(req.params.id, { status: 'resolved' }, { new: true });
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }
    // Optionally, delete the reported item based on itemType
    res.json(report);
  } catch (error) {
    console.error('resolveReport error:', error);
    res.status(500).json({ error: 'Failed to resolve report', details: error.message });
  }
};

module.exports = { addReport, getReports, resolveReport };