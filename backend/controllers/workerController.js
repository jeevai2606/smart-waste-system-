const Collection = require('../models/Collection');
const Violation = require('../models/Violation');

// @desc  Get assigned routes for worker
// @route GET /api/worker/assigned-route
const getAssignedRoute = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const collections = await Collection.find({ workerId: req.user._id, date: today });
    res.json(collections);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Update a stop status in a collection route
// @route POST /api/worker/update-collection
const updateCollection = async (req, res) => {
  try {
    const { collectionId, stopIndex, status } = req.body;
    const collection = await Collection.findById(collectionId);
    if (!collection) return res.status(404).json({ message: 'Collection not found' });
    if (collection.workerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    collection.stops[stopIndex].status = status;
    collection.stops[stopIndex].updatedAt = new Date();

    // Update overall status
    const allDone = collection.stops.every(s => s.status !== 'pending');
    const anyCollected = collection.stops.some(s => s.status === 'collected');
    if (allDone) collection.overallStatus = 'completed';
    else if (anyCollected) collection.overallStatus = 'in-progress';

    await collection.save();
    res.json({ message: 'Collection updated', collection });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Report a non-segregated household
// @route POST /api/worker/report-household
const reportHousehold = async (req, res) => {
  try {
    const { houseAddress, area, reason } = req.body;
    const photo = req.file ? req.file.filename : '';
    const violation = await Violation.create({
      houseAddress,
      area: area || req.user.area,
      reportedBy: req.user._id,
      reason,
      photo,
    });
    res.status(201).json({ message: 'Household reported', violation });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAssignedRoute, updateCollection, reportHousehold };
