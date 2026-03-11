const Facility = require('../models/Facility');

// @desc  Get all facilities
// @route GET /api/facilities
const getFacilities = async (req, res) => {
  try {
    const { type } = req.query;
    const filter = type ? { type } : {};
    const facilities = await Facility.find(filter);
    res.json(facilities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc  Add a facility (admin only)
// @route POST /api/facilities
const addFacility = async (req, res) => {
  try {
    const { name, type, address, lat, lng, phone, hours } = req.body;
    const facility = await Facility.create({
      name, type, address,
      location: { lat: parseFloat(lat), lng: parseFloat(lng) },
      phone, hours,
    });
    res.status(201).json({ message: 'Facility added', facility });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getFacilities, addFacility };
