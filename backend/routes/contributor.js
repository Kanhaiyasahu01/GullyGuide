const express = require('express');
const {
  applyForContributor,
  getApplications,
  getMyApplication,
  reviewApplication
} = require('../controllers/contributorController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const router = express.Router();

const User = require('../models/User');
const Vote = require('../models/vote');
// Apply for verified contributor (any authenticated user)
router.post('/apply', auth, applyForContributor);

// Get user's own application status
router.get('/my-application', auth, getMyApplication);

// Get all applications (admin only)
router.get('/applications', auth, roleCheck(['admin']), getApplications);

// Review application (admin only)
router.patch('/applications/:id/review', auth, roleCheck(['admin']), reviewApplication);

// GET /api/contributors/all
// Returns all active verified_contributors with vote counts
router.get('/all', async (req, res) => {
  try {
    const contributors = await User.find({ 
      role: 'verified_contributor',
      status: 'active'
    }).select('-password');

    const withVotes = await Promise.all(
      contributors.map(async (c) => {
        const votes = await Vote.countDocuments({ contributorId: c._id });
        return { ...c.toObject(), votes };
      })
    );

    withVotes.sort((a, b) => b.votes - a.votes);
    res.json(withVotes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/contributors/profile/:id
// Returns one verified_contributor with vote count
router.get('/profile/:id', async (req, res) => {
  try {
    const contributor = await User.findOne({ 
      _id: req.params.id,
      role: 'verified_contributor',
      status: 'active'
    }).select('-password');

    if (!contributor)
      return res.status(404).json({ message: 'Contributor not found' });

    const votes = await Vote.countDocuments({ contributorId: req.params.id });
    res.json({ ...contributor.toObject(), votes });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/contributors/vote/:id
// Records a vote — one per user per contributor
router.post('/vote/:id', auth, async (req, res) => {
  try {
    const contributor = await User.findOne({ 
      _id: req.params.id,
      role: 'verified_contributor',
      status: 'active'
    });

    if (!contributor)
      return res.status(404).json({ message: 'Contributor not found' });

    const userId = req.user.id || req.user._id;
    if (!userId) {
      return res.status(401).json({ message: 'Invalid user session' });
    }

    const existingVote = await Vote.findOne({ contributorId: req.params.id, userId });

    if (existingVote) {
      return res.json({ message: 'Vote already recorded', alreadyVoted: true });
    }

    const newVote = new Vote({ contributorId: req.params.id, userId });
    await newVote.save();

    return res.json({ message: 'Vote recorded', alreadyVoted: false });
  } catch (err) {
    console.error('Vote route error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/contributors/vote-status/:id
// Returns whether current user already voted for this contributor
router.get('/vote-status/:id', auth, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    if (!userId) {
      return res.status(401).json({ message: 'Invalid user session' });
    }

    const existingVote = await Vote.findOne({
      contributorId: req.params.id,
      userId
    });

    res.json({ voted: Boolean(existingVote) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
