const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctorController');
const auth = require('../middleware/auth');

router.put('/profile', auth, doctorController.updateDoctorProfile);
router.put('/online-status', auth, doctorController.updateOnlineStatus);
router.get('/appointments', auth, doctorController.getDoctorAppointments);
router.put('/appointments/:id', auth, doctorController.updateAppointmentStatus);
router.get('/', doctorController.listDoctors);
router.get('/:id', doctorController.getDoctor);

module.exports = router;

