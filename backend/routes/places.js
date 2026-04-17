const express = require('express');
const upload = require('../config/multer');
const { 
  getPlaces, 
  getPendingPlaces, 
  addPlace, 
  addPlaceFeedback,
  updatePlace, 
  deletePlace, 
  approvePlace, 
  rejectPlace 
} = require('../controllers/placesController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const router = express.Router();

// ============ PUBLIC ENDPOINTS ============
// Get all approved places
router.get('/', getPlaces);

// ============ ADMIN ENDPOINTS (More specific routes FIRST) ============
// Get all pending places (awaiting approval)
router.get('/admin/pending', auth, roleCheck(['admin']), getPendingPlaces);

// ============ CONTRIBUTOR/ADMIN ENDPOINTS ============
// Add new place (contributors and admins)
router.post('/', auth, roleCheck(['admin', 'verified_contributor', 'normal']), upload.array('images', 5), addPlace);

// Update place (creator or admin)
router.put('/:id', auth, upload.array('images', 5), updatePlace);

// Add place feedback or suggestions (authenticated users)
router.post('/:id/feedback', auth, addPlaceFeedback);

// Delete place (creator or admin)
router.delete('/:id', auth, deletePlace);

// Approve place (admin only)
router.patch('/:id/approve', auth, roleCheck(['admin']), approvePlace);

// Reject place (admin only)
router.patch('/:id/reject', auth, roleCheck(['admin']), rejectPlace);

module.exports = router;