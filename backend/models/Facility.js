const mongoose = require('mongoose');

const facilitySchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['recycling', 'scrap', 'plant', 'compost'], required: true },
  address: { type: String, required: true },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  phone: { type: String, default: '' },
  hours: { type: String, default: 'Mon-Sat 8am-6pm' },
}, { timestamps: true });

module.exports = mongoose.model('Facility', facilitySchema);
