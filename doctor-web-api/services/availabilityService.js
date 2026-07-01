const { Availability } = require('../models');

exports.addAvailability = async (req, res) => {
  try {
    const { day, startTime, endTime } = req.body;
    const availability = await Availability.create({ day, startTime, endTime, doctorId: req.user.id });
    res.status(201).json(availability);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getDoctorAvailability = async (req, res) => {
  try {
    const availability = await Availability.findAll({ where: { doctorId: req.params.doctorId } });
    res.json(availability);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};