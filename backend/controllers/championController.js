const Violation = require('../models/Violation');
const Complaint = require('../models/Complaint');

// @desc  Submit inspection report
// @route POST /api/champion/inspection-report
const submitInspectionReport = async (req, res) => {
  try {
    const { houseAddress, area, reason, penalty } = req.body;
    const photo = req.file ? req.file.filename : '';
    const violation = await Violation.create({
      houseAddress,
      area,
      reportedBy: req.user._id,
      reason,
      penalty: penalty || 100,
      photo,
    });
    res.status(201).json({ message: 'Inspection report submitted', violation });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Get area status - violations and complaints
// @route GET /api/champion/area-status
const getAreaStatus = async (req, res) => {
  try {
    const area = req.query.area || req.user.area || '';
    const violations = await Violation.find(area ? { area } : {})
      .populate('reportedBy', 'name')
      .sort({ createdAt: -1 })
      .limit(20);
    const complaints = await Complaint.find()
      .populate('userId', 'name address')
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ violations, complaints });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { submitInspectionReport, getAreaStatus };
