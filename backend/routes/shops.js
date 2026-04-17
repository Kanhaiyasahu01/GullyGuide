const express = require('express');
const upload = require('../config/multer');
const { 
  getShops, 
  getShopsNearMe, 
  getShopsByCategory, 
  addShop, 
  updateShop, 
  deleteShop 
} = require('../controllers/shopsController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

const router = express.Router();
// Public routes
router.get('/', getShops);
router.get('/near/me', getShopsNearMe);
router.get('/category/:category', getShopsByCategory);

// Protected routes (admin and verified contributors)
router.post('/add', auth, roleCheck(['admin', 'verified_contributor']), upload.array('images', 5), addShop);
router.put('/:id', auth, roleCheck(['admin', 'verified_contributor']), updateShop);
router.delete('/:id', auth, roleCheck(['admin']), deleteShop);

module.exports = router;
