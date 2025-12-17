const express = require('express');
const { getEvents, addEvent, approveEvent } = require('../controllers/eventsController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const router = express.Router();

router.get('/', getEvents);
router.post('/add', auth, addEvent);
router.patch('/:id/approve', auth, roleCheck(['admin', 'verified_contributor']), approveEvent);
module.exports = router;