// routes/applications.js
const express = require('express');
const uploadCV = require('../config/multerCV');
const { submitApplication, getApplications, getApplicationDetail } = require('../controllers/applicationsController');
const auth = require('../middleware/auth');
const router = express.Router();

router.post('/', auth, uploadCV.single('cv'), submitApplication);
router.get('/', auth, getApplications);
router.get('/:id', auth, getApplicationDetail);

module.exports = router;
