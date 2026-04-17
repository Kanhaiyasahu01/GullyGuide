const express = require('express');
const upload = require('../config/multer');
const { getNews, addNews, approveNews } = require('../controllers/newsController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const router = express.Router();

router.get('/', getNews);
router.post('/', auth, upload.single('image'), addNews);
router.patch('/:id/approve', auth, roleCheck(['admin']), approveNews);
module.exports = router;