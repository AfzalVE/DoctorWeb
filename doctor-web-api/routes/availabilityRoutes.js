const express = require('express');
const router = express.Router();
const availabilityService = require('../services/availabilityService');
const auth = require('../middleware/auth');

router.post('/', auth, availabilityService.addAvailability);
router.get('/:doctorId', availabilityService.getDoctorAvailability);

module.exports = router;