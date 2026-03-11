const express = require('express');
const router = express.Router();
const { getAssignedRoute, updateCollection, reportHousehold } = require('../controllers/workerController');
const { protect, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect, requireRole('worker', 'admin'));

router.get('/assigned-route', getAssignedRoute);
router.post('/update-collection', updateCollection);
router.post('/report-household', upload.single('photo'), reportHousehold);

module.exports = router;
