const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/register/doctor', authController.registerDoctor);
router.post('/register/patient', authController.registerPatient);
router.post('/login', authController.login);
router.get('/profile', auth, authController.getProfile);
router.put('/profile', auth, upload.single('profilePhoto'), authController.updateProfile);
router.post('/logout', auth, authController.logout);

module.exports = router;