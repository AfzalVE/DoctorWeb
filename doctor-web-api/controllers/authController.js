const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Doctor, Patient } = require('../models');
require('dotenv').config();

exports.registerDoctor = async (req, res) => {
  try {
    const { name, email, mobile, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const doctor = await Doctor.create({ name, email, mobile, password: hashedPassword });
    const token = jwt.sign({ id: doctor.id, role: 'doctor' }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
    res.status(201).json({ token, doctor: { id: doctor.id, name, email, mobile } });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.registerPatient = async (req, res) => {
  try {
    const { name, email, mobile, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const patient = await Patient.create({ name, email, mobile, password: hashedPassword });
    const token = jwt.sign({ id: patient.id, role: 'patient' }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
    res.status(201).json({ token, patient: { id: patient.id, name, email, mobile } });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const doctor = await Doctor.findOne({ where: { email } });
    if (doctor) {
      const isMatch = await bcrypt.compare(password, doctor.password);
      if (isMatch) {
        const token = jwt.sign({ id: doctor.id, role: 'doctor' }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
        return res.json({ token, role: 'doctor', user: { id: doctor.id, name: doctor.name, email, mobile: doctor.mobile, profilePhoto: doctor.profilePhoto } });
      }
    }
    const patient = await Patient.findOne({ where: { email } });
    if (patient) {
      const isMatch = await bcrypt.compare(password, patient.password);
      if (isMatch) {
        const token = jwt.sign({ id: patient.id, role: 'patient' }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
        return res.json({ token, role: 'patient', user: { id: patient.id, name: patient.name, email, mobile: patient.mobile } });
      }
    }
    res.status(400).json({ message: 'Invalid credentials' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const { role, id } = req.user;
    const Model = role === 'doctor' ? Doctor : Patient;
    const user = await Model.findByPk(id, {
      include: role === 'doctor' ? [{ model: require('../models/Service'), through: { attributes: [] } }, { model: require('../models/Availability') }] : []
    });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { role, id } = req.user;
    const Model = role === 'doctor' ? Doctor : Patient;
    const user = await Model.findByPk(id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    await user.update(req.body);
    if (req.file) {
      await user.update({ profilePhoto: `/uploads/${role}s/${req.file.filename}` });
    }
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.logout = async (req, res) => {
  res.json({ message: 'Logged out successfully' });
};