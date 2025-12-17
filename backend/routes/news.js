const express = require('express');
const multer = require('multer');
const { getNews, addNews, approveNews } = require('../controllers/newsController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.get('/', getNews);
router.post('/add', auth, upload.single('image'), addNews);
router.patch('/:id/approve', auth, roleCheck(['admin', 'verified_contributor']), approveNews);
module.exports = router;