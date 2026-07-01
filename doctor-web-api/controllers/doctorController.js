const { Op } = require('sequelize');
const { Doctor, Patient, Service, Availability, Appointment, Case } = require('../models');

exports.listDoctors = async (req, res) => {
  try {
    const { search, day, service, online } = req.query;
    const where = {};
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { specialization: { [Op.like]: `%${search}%` } }
      ];
    }
    if (online === 'true') where.isOnline = true;

    const serviceInclude = { model: Service, through: { attributes: [] } };
    if (service) serviceInclude.where = { title: { [Op.like]: `%${service}%` } };

    const availabilityInclude = { model: Availability };
    if (day) availabilityInclude.where = { day, isActive: true };

    const doctors = await Doctor.findAll({
      where,
      include: [serviceInclude, availabilityInclude],
      order: [['isOnline', 'DESC'], ['rating', 'DESC'], ['name', 'ASC']]
    });
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findByPk(req.params.id, {
      include: [
        { model: Service, through: { attributes: [] } },
        { model: Availability }
      ]
    });
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    res.json(doctor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateDoctorProfile = async (req, res) => {
  try {
    const doctor = await Doctor.findByPk(req.user.id);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    const { services = [], availabilities = [], ...profile } = req.body;
    await doctor.update(profile);

    if (Array.isArray(services)) {
      await Service.destroy({ where: {}, truncate: false });
      const savedServices = [];
      for (const item of services.filter(s => s.title)) {
        const service = await Service.create({ title: item.title, description: item.description, price: item.price || doctor.consultationFee || 0 });
        savedServices.push(service);
      }
      await doctor.setServices(savedServices);
    }

    if (Array.isArray(availabilities)) {
      await Availability.destroy({ where: { doctorId: doctor.id } });
      await Availability.bulkCreate(availabilities.filter(a => a.day && a.startTime && a.endTime).map(a => ({ ...a, doctorId: doctor.id, isActive: a.isActive !== false })));
    }

    const updated = await Doctor.findByPk(doctor.id, { include: [{ model: Service, through: { attributes: [] } }, { model: Availability }] });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateOnlineStatus = async (req, res) => {
  try {
    const doctor = await Doctor.findByPk(req.user.id);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    await doctor.update({ isOnline: req.body.isOnline });
    res.json({ isOnline: doctor.isOnline });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getDoctorAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.findAll({
      where: { doctorId: req.user.id },
      include: [{ model: Patient }, { model: Case }],
      order: [['date', 'DESC'], ['timeSlot', 'ASC']]
    });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateAppointmentStatus = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({ where: { id: req.params.id, doctorId: req.user.id } });
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    await appointment.update({ status: req.body.status });
    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

