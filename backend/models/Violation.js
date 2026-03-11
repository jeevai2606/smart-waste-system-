const mongoose = require('mongoose');

const violationSchema = new mongoose.Schema({
  houseAddress: { type: String, required: true },
  area: { type: String, required: true },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reason: { type: String, required: true },
  penalty: { type: Number, default: 100 },
  photo: { type: String, default: '' },
  status: { type: String, enum: ['open', 'resolved'], default: 'open' },
}, { timestamps: true });

module.exports = mongoose.model('Violation', violationSchema);
