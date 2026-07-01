const { Patient, Appointment, Doctor } = require('../models');
const { sendEmail } = require('../services/emailService');

exports.bookAppointment = async (req, res) => {
  try {
    const { doctorId, date, timeSlot, description, fees } = req.body;
    const doctor = await Doctor.findByPk(doctorId);
    const patient = await Patient.findByPk(req.user.id);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    const appointment = await Appointment.create({
      doctorId,
      patientId: req.user.id,
      date,
      timeSlot,
      description,
      fees: fees || doctor.consultationFee || 0,
      paymentStatus: 'paid'
    });

    await sendEmail(patient.email, 'Appointment Booked', `Your appointment with Dr. ${doctor.name} on ${date} at ${timeSlot} has been booked.`);
    await sendEmail(doctor.email, 'New Appointment Request', `You have a new appointment request from ${patient.name} on ${date} at ${timeSlot}.`);
    res.status(201).json(appointment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getPatientAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.findAll({
      where: { patientId: req.user.id },
      include: [{ model: Doctor }, { model: require('../models').Case }],
      order: [['date', 'DESC'], ['timeSlot', 'ASC']]
    });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
