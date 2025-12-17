const express = require('express');
const multer = require('multer');
const { getPlaces, addPlace } = require('../controllers/placesController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.get('/', getPlaces);
router.post('/add', auth, roleCheck(['admin', 'verified_contributor']), upload.array('images', 5), addPlace);
module.exports = router;