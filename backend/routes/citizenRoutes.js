const express = require('express');
const router = express.Router();
const { getTraining, completeTraining, reportDumping, getCollectionSchedule, getRewards } = require('../controllers/citizenController');
const { protect, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect, requireRole('citizen', 'admin'));

router.get('/training', getTraining);
router.post('/complete-training', completeTraining);
router.post('/report-dumping', upload.single('photo'), reportDumping);
router.get('/collection-schedule', getCollectionSchedule);
router.get('/rewards', getRewards);

module.exports = router;
