const Training = require('../models/Training');
const Complaint = require('../models/Complaint');
const Collection = require('../models/Collection');
const User = require('../models/User');

// @desc  Get training materials
// @route GET /api/citizen/training
const getTraining = async (req, res) => {
  try {
    const trainingRecord = await Training.findOne({ userId: req.user._id });
    const videos = [
      { id: 1, title: 'Basics of Waste Segregation', url: 'https://www.youtube.com/embed/eHEBjuhLFKI', duration: '5 min' },
      { id: 2, title: 'Wet vs Dry Waste', url: 'https://www.youtube.com/embed/YpX_lM6xJCk', duration: '4 min' },
      { id: 3, title: 'Hazardous Waste Disposal', url: 'https://www.youtube.com/embed/K3x7p5wPa7E', duration: '6 min' },
    ];
    const quizQuestions = [
      { id: 1, question: 'Which bin should food waste go into?', options: ['Green (Wet)', 'Blue (Dry)', 'Red (Hazardous)', 'Any'], answer: 0 },
      { id: 2, question: 'An empty plastic bottle belongs in:', options: ['Green (Wet)', 'Blue (Dry)', 'Red (Hazardous)', 'Garbage'], answer: 1 },
      { id: 3, question: 'Old medicines should be placed in:', options: ['Green (Wet)', 'Blue (Dry)', 'Red (Hazardous)', 'Normal bin'], answer: 2 },
      { id: 4, question: 'Newspaper and cardboard are:', options: ['Wet waste', 'Dry waste', 'Hazardous', 'Medical waste'], answer: 1 },
      { id: 5, question: 'What color bin is typically used for wet/organic waste?', options: ['Blue', 'Red', 'Green', 'Yellow'], answer: 2 },
    ];
    res.json({ videos, quizQuestions, trainingRecord });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Complete training / submit quiz
// @route POST /api/citizen/complete-training
const completeTraining = async (req, res) => {
  try {
    const { score, totalQuestions } = req.body;
    const percentage = (score / totalQuestions) * 100;
    const passed = percentage >= 60;

    let trainingRecord = await Training.findOne({ userId: req.user._id });
    if (trainingRecord && trainingRecord.completed) {
      return res.json({ message: 'Training already completed', trainingRecord });
    }

    const certificateId = passed ? `CERT-${req.user._id}-${Date.now()}` : null;
    if (trainingRecord) {
      trainingRecord.quizScore = percentage;
      trainingRecord.completed = passed;
      trainingRecord.certificateId = certificateId || '';
      trainingRecord.completedAt = passed ? new Date() : null;
      await trainingRecord.save();
    } else {
      trainingRecord = await Training.create({
        userId: req.user._id,
        quizScore: percentage,
        completed: passed,
        certificateId: certificateId || '',
        completedAt: passed ? new Date() : null,
      });
    }

    if (passed) {
      await User.findByIdAndUpdate(req.user._id, { $inc: { rewardPoints: 50 } });
    }
    res.json({ passed, percentage, certificateId, message: passed ? 'Congratulations! You passed.' : 'Score below 60%. Please retake.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Report illegal dumping
// @route POST /api/citizen/report-dumping
const reportDumping = async (req, res) => {
  try {
    const { description, lat, lng, address } = req.body;
    const photo = req.file ? req.file.filename : '';
    const complaint = await Complaint.create({
      userId: req.user._id,
      photo,
      location: { lat: parseFloat(lat) || 0, lng: parseFloat(lng) || 0, address: address || '' },
      description,
    });
    // Reward for reporting
    await User.findByIdAndUpdate(req.user._id, { $inc: { rewardPoints: 10 } });
    res.status(201).json({ message: 'Complaint submitted successfully', complaint });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Get collection schedule for citizen's area
// @route GET /api/citizen/collection-schedule
const getCollectionSchedule = async (req, res) => {
  try {
    const area = req.user.area;
    const collections = await Collection.find({ area })
      .populate('workerId', 'name phone')
      .sort({ date: -1 })
      .limit(10);
    res.json(collections);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Get citizen's rewards
// @route GET /api/citizen/rewards
const getRewards = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('name rewardPoints');
    const complaints = await Complaint.countDocuments({ userId: req.user._id });
    const training = await Training.findOne({ userId: req.user._id });
    res.json({
      rewardPoints: user.rewardPoints,
      stats: {
        complaintsReported: complaints,
        trainingCompleted: training?.completed || false,
        quizScore: training?.quizScore || 0,
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getTraining, completeTraining, reportDumping, getCollectionSchedule, getRewards };
