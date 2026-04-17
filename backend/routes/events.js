const express = require('express');
const { getEvents, addEvent, approveEvent, submitEventRegistration } = require('../controllers/eventsController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const upload = require('../config/multer');
const router = express.Router();

router.get('/', getEvents);
router.post('/register', auth, submitEventRegistration);
router.post('/:id/register', auth, submitEventRegistration);
router.post(
  '/add',
  auth,
  roleCheck(['employer', 'verified_contributor']),
  upload.single('photo'),
  addEvent
);
router.patch('/:id/approve', auth, roleCheck(['admin']), approveEvent);
module.exports = router;