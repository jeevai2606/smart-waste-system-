const express = require('express');
const router = express.Router();
const { submitInspectionReport, getAreaStatus } = require('../controllers/championController');
const { protect, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect, requireRole('champion', 'admin'));

router.post('/inspection-report', upload.single('photo'), submitInspectionReport);
router.get('/area-status', getAreaStatus);

module.exports = router;
