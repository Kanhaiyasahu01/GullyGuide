// routes/notifications.js
const express = require('express');
const { getNotifications, markAsRead, markAllAsRead } = require('../controllers/notificationsController');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/', auth, getNotifications);
router.patch('/:id/read', auth, markAsRead);
router.patch('/', auth, markAllAsRead);

module.exports = router;
