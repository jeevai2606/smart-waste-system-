const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  photo: { type: String, default: '' },
  location: {
    lat: { type: Number },
    lng: { type: Number },
    address: { type: String, default: '' },
  },
  description: { type: String, required: true },
  status: { type: String, enum: ['pending', 'assigned', 'resolved'], default: 'pending' },
  assignedWorkerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true });

module.exports = mongoose.model('Complaint', complaintSchema);
