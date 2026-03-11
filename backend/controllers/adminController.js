const User = require('../models/User');
const Complaint = require('../models/Complaint');
const Collection = require('../models/Collection');
const Violation = require('../models/Violation');
const Training = require('../models/Training');

// @desc  Get all users
// @route GET /api/admin/users
const getUsers = async (req, res) => {
  try {
    const { role } = req.query;
    const filter = role ? { role } : {};
    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Toggle user active status
// @route PATCH /api/admin/users/:id/toggle
const toggleUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}`, isActive: user.isActive });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Get all complaints
// @route GET /api/admin/complaints
const getComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate('userId', 'name email address')
      .populate('assignedWorkerId', 'name phone')
      .sort({ createdAt: -1 });
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Assign a worker to a complaint
// @route POST /api/admin/assign-worker
const assignWorker = async (req, res) => {
  try {
    const { complaintId, workerId } = req.body;
    const complaint = await Complaint.findByIdAndUpdate(
      complaintId,
      { assignedWorkerId: workerId, status: 'assigned' },
      { new: true }
    ).populate('assignedWorkerId', 'name phone');
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
    res.json({ message: 'Worker assigned', complaint });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Update complaint status
// @route PATCH /api/admin/complaints/:id/status
const updateComplaintStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const complaint = await Complaint.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json({ message: 'Status updated', complaint });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Create a collection route for a worker
// @route POST /api/admin/create-route
const createRoute = async (req, res) => {
  try {
    const { workerId, route, area, stops, date } = req.body;
    const collection = await Collection.create({
      workerId,
      route,
      area,
      stops: stops.map(s => ({ address: s, status: 'pending' })),
      date: date || new Date().toISOString().split('T')[0],
    });
    res.status(201).json({ message: 'Route created', collection });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Get all collection routes
// @route GET /api/admin/collections
const getCollections = async (req, res) => {
  try {
    const collections = await Collection.find()
      .populate('workerId', 'name phone area')
      .sort({ date: -1 });
    res.json(collections);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Analytics report
// @route GET /api/admin/reports
const getReports = async (req, res) => {
  try {
    const [totalUsers, totalComplaints, pendingComplaints, resolvedComplaints,
           totalViolations, totalCollections, completedCollections, trainedUsers] = await Promise.all([
      User.countDocuments(),
      Complaint.countDocuments(),
      Complaint.countDocuments({ status: 'pending' }),
      Complaint.countDocuments({ status: 'resolved' }),
      Violation.countDocuments(),
      Collection.countDocuments(),
      Collection.countDocuments({ overallStatus: 'completed' }),
      Training.countDocuments({ completed: true }),
    ]);

    // Role breakdown
    const citizens = await User.countDocuments({ role: 'citizen' });
    const workers = await User.countDocuments({ role: 'worker' });
    const champions = await User.countDocuments({ role: 'champion' });

    // Recent activity
    const recentComplaints = await Complaint.find().populate('userId', 'name').sort({ createdAt: -1 }).limit(5);
    const recentViolations = await Violation.find().populate('reportedBy', 'name').sort({ createdAt: -1 }).limit(5);

    res.json({
      summary: {
        totalUsers, citizens, workers, champions,
        totalComplaints, pendingComplaints, resolvedComplaints,
        totalViolations, totalCollections, completedCollections, trainedUsers,
      },
      recentComplaints,
      recentViolations,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getUsers, toggleUser, getComplaints, assignWorker, updateComplaintStatus, createRoute, getCollections, getReports };
