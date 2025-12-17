// routes/jobs.js
const express = require('express');
const upload = require('../config/multer'); // new
const { getJobs, addJob, approveJob, applyJob } = require('../controllers/jobsController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const router = express.Router();

router.get('/', getJobs);

// attach upload.single('photo') BEFORE your controller
router.post(
  '/add',
  auth,
  roleCheck(['employer', 'verified_contributor']),
  upload.single('photo'),
  addJob
);

router.patch('/:id/approve', auth, roleCheck(['admin']), approveJob);

router.post('/:id/apply', auth, applyJob);

module.exports = router;
