const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patientController');
const auth = require('../middleware/auth');

router.post('/appointments', auth, patientController.bookAppointment);
router.get('/appointments', auth, patientController.getPatientAppointments);

module.exports = router;