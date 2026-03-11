const mongoose = require('mongoose');

const collectionSchema = new mongoose.Schema({
  workerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  route: { type: String, required: true },
  area: { type: String, required: true },
  stops: [
    {
      address: { type: String, required: true },
      status: { type: String, enum: ['pending', 'collected', 'missed'], default: 'pending' },
      updatedAt: { type: Date },
    }
  ],
  date: { type: String, required: true },
  overallStatus: { type: String, enum: ['pending', 'in-progress', 'completed'], default: 'pending' },
}, { timestamps: true });

module.exports = mongoose.model('Collection', collectionSchema);
