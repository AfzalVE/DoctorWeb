const express = require('express');
const router = express.Router();
const caseController = require('../controllers/caseController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/', auth, caseController.createCase);
router.get('/', auth, caseController.getCases);
router.post('/prescriptions', auth, caseController.addPrescription);
router.post('/documents', auth, upload.single('document'), caseController.uploadDocument);
router.delete('/documents/:documentId', auth, caseController.deleteDocument);
router.post('/feedback', auth, caseController.addFeedback);
router.get('/:id/prescriptions', auth, caseController.getPrescriptions);
router.put('/:id/prescriptions/:groupId', auth, caseController.updatePrescription);
router.put('/:id/prescriptions/:groupId/publish', auth, caseController.updatePrescriptionPublish);
router.delete('/:id/prescriptions/:groupId', auth, caseController.deletePrescription);
router.get('/:id/messages', auth, caseController.getMessages);
router.post('/:id/messages', auth, caseController.addMessage);
router.put('/:id/status', auth, caseController.updateCaseStatus);
router.get('/report', auth, caseController.generateReport);
router.delete('/:id', auth, caseController.deleteCase);
router.get('/:id', auth, caseController.getCase);

module.exports = router;



