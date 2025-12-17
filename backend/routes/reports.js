const express = require('express');
const { addReport, getReports, resolveReport } = require('../controllers/reportsController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const router = express.Router();

router.post('/', auth, addReport);
router.get('/', auth, roleCheck(['admin']), getReports);
router.patch('/:id/resolve', auth, roleCheck(['admin']), resolveReport);
module.exports = router;