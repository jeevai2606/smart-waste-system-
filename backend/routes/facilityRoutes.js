const express = require('express');
const router = express.Router();
const { getFacilities, addFacility } = require('../controllers/facilityController');
const { protect, requireRole } = require('../middleware/auth');

router.get('/', getFacilities);
router.post('/', protect, requireRole('admin'), addFacility);

module.exports = router;
