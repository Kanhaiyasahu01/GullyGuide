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

// Apply for verified contributor (any authenticated user)
router.post('/apply', auth, applyForContributor);

// Get user's own application status
router.get('/my-application', auth, getMyApplication);

// Get all applications (admin only)
router.get('/applications', auth, roleCheck(['admin']), getApplications);

// Review application (admin only)
router.patch('/applications/:id/review', auth, roleCheck(['admin']), reviewApplication);

module.exports = router;
