const express = require('express');
const router = express.Router();
const {
  getUsers, toggleUser, getComplaints, assignWorker,
  updateComplaintStatus, createRoute, getCollections, getReports
} = require('../controllers/adminController');
const { protect, requireRole } = require('../middleware/auth');

router.use(protect, requireRole('admin'));

router.get('/users', getUsers);
router.patch('/users/:id/toggle', toggleUser);
router.get('/complaints', getComplaints);
router.post('/assign-worker', assignWorker);
router.patch('/complaints/:id/status', updateComplaintStatus);
router.post('/create-route', createRoute);
router.get('/collections', getCollections);
router.get('/reports', getReports);

module.exports = router;
