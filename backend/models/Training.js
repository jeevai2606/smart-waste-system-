const mongoose = require('mongoose');

const trainingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  completed: { type: Boolean, default: false },
  quizScore: { type: Number, default: 0 },
  certificateId: { type: String, default: '' },
  completedAt: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Training', trainingSchema);
