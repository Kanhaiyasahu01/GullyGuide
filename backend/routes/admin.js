const express = require('express');
const {
  getDashboard,
  getUsers,
  manageUser,
  removeVerifiedContributor,
  getPendingNews,
  getPendingJobs,
  getPendingEvents,
  getPendingShops,
  approveNews,
  approveJob,
  approveEvent,
  approveShop,
  getReports,
  resolveReport
} = require('../controllers/adminController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

const router = express.Router();

// ============ DASHBOARD ============
router.get('/dashboard', auth, roleCheck(['admin']), getDashboard);

// ============ USER MANAGEMENT ============
router.get('/users', auth, roleCheck(['admin']), getUsers);
router.patch('/user/:id', auth, roleCheck(['admin']), manageUser);
router.patch('/user/:id/remove', auth, roleCheck(['admin']), removeVerifiedContributor);

// ============ PENDING CONTENT ============
router.get('/pending-news', auth, roleCheck(['admin']), getPendingNews);
router.get('/pending-jobs', auth, roleCheck(['admin']), getPendingJobs);
router.get('/pending-events', auth, roleCheck(['admin']), getPendingEvents);
router.get('/pending-shops', auth, roleCheck(['admin']), getPendingShops);

// ============ APPROVAL ENDPOINTS ============
router.patch('/news/:id/approve', auth, roleCheck(['admin']), approveNews);
router.patch('/jobs/:id/approve', auth, roleCheck(['admin']), approveJob);
router.patch('/events/:id/approve', auth, roleCheck(['admin']), approveEvent);
router.patch('/shops/:id/approve', auth, roleCheck(['admin']), approveShop);

// ============ REPORTS ============
router.get('/reports', auth, roleCheck(['admin']), getReports);
router.patch('/reports/:id/resolve', auth, roleCheck(['admin']), resolveReport);

module.exports = router;