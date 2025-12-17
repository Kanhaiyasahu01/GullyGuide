const express = require('express');
const { getDashboard, manageUser } = require('../controllers/adminController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const router = express.Router();

router.get('/dashboard', auth, roleCheck(['admin']), getDashboard);
router.patch('/user/:id', auth, roleCheck(['admin']), manageUser);
module.exports = router;