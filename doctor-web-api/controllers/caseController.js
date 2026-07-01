const { Case, Prescription, Document, Appointment, Doctor, Patient, Feedback, CaseMessage } = require('../models');

exports.createCase = async (req, res) => {
  try {
    const { appointmentId, diagnosis } = req.body;
    const appointment = await Appointment.findByPk(appointmentId);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    const caseRecord = await Case.create({ appointmentId, doctorId: appointment.doctorId, patientId: appointment.patientId, diagnosis });
    await appointment.update({ status: 'accepted' });
    res.status(201).json(caseRecord);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getCases = async (req, res) => {
  try {
    const { role, id } = req.user;
    const where = role === 'doctor' ? { doctorId: id } : { patientId: id };
    const cases = await Case.findAll({
      where,
      include: [
        { model: Prescription },
        { model: Document },
        { model: require('../models').Doctor, attributes: ['id', 'name', 'profilePhoto'] },
        { model: require('../models').Patient, attributes: ['id', 'name'] }
      ]
    });
    res.json(cases);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getCase = async (req, res) => {
  try {
    const { role, id } = req.user;
    const caseRecord = await Case.findOne({
      where: { id: req.params.id },
      include: [
        { model: Prescription },
        { model: Document },
        { model: require('../models').Doctor },
        { model: require('../models').Patient },
        { model: require('../models').Appointment }
      ]
    });
    if (!caseRecord) return res.status(404).json({ message: 'Case not found' });
    if (role === 'doctor' && caseRecord.doctorId !== id) return res.status(403).json({ message: 'Access denied' });
    if (role === 'patient' && caseRecord.patientId !== id) return res.status(403).json({ message: 'Access denied' });
    res.json(caseRecord);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const findAccessibleCase = async (caseId, user) => {
  const caseRecord = await Case.findOne({ where: { id: caseId } });
  if (!caseRecord) return null;
  if (user.role === 'doctor' && caseRecord.doctorId !== user.id) return null;
  if (user.role === 'patient' && caseRecord.patientId !== user.id) return null;
  return caseRecord;
};

exports.getMessages = async (req, res) => {
  try {
    const caseRecord = await findAccessibleCase(req.params.id, req.user);
    if (!caseRecord) return res.status(404).json({ message: 'Case not found or access denied' });
    const messages = await CaseMessage.findAll({
      where: { caseId: caseRecord.id },
      order: [['createdAt', 'ASC']]
    });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.addMessage = async (req, res) => {
  try {
    const text = req.body.message?.trim();
    if (!text) return res.status(400).json({ message: 'Message is required' });
    const caseRecord = await findAccessibleCase(req.params.id, req.user);
    if (!caseRecord) return res.status(404).json({ message: 'Case not found or access denied' });
    const sender = req.user.role === 'doctor'
      ? await Doctor.findByPk(req.user.id)
      : await Patient.findByPk(req.user.id);
    const chatMessage = await CaseMessage.create({
      caseId: caseRecord.id,
      message: text,
      senderRole: req.user.role,
      senderId: req.user.id,
      senderName: sender?.name || req.user.role
    });
    res.status(201).json(chatMessage);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const makeGroupId = () => `RX-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const serializePrescriptionGroup = (items) => {
  const first = items[0];
  return {
    id: first.prescriptionGroupId || `legacy-${first.id}`,
    prescriptionDate: first.prescriptionDate || first.createdAt,
    title: first.title || first.medicine,
    notesText: first.notesText || first.notes || '',
    patientInfo: first.patientInfo || {},
    letterpad: first.letterpad || {},
    advice: first.advice || [],
    nextVisit: first.nextVisit || '',
    published: !!first.published,
    showSignature: first.showSignature !== false,
    showStamp: first.showStamp !== false,
    logoImage: first.logoImage || first.letterpad?.logoImage || '',
    signatureImage: first.signatureImage || first.letterpad?.signatureImage || '',
    stampImage: first.stampImage || first.letterpad?.stampImage || '',
    createdAt: first.createdAt,
    updatedAt: first.updatedAt,
    medicines: items.map(item => ({
      id: item.id,
      medicine: item.medicine,
      dosage: item.dosage,
      frequency: item.frequency,
      duration: item.duration,
      notes: item.notes
    }))
  };
};

const getPrescriptionGroups = async (caseId, user) => {
  const caseRecord = await findAccessibleCase(caseId, user);
  if (!caseRecord) return null;
  const where = { caseId: caseRecord.id };
  if (user.role === 'patient') where.published = true;
  const rows = await Prescription.findAll({ where, order: [['createdAt', 'DESC'], ['id', 'ASC']] });
  const grouped = new Map();
  rows.forEach(row => {
    const key = row.prescriptionGroupId || `legacy-${row.id}`;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(row);
  });
  return Array.from(grouped.values()).map(serializePrescriptionGroup);
};
exports.getPrescriptions = async (req, res) => {
  try {
    const groups = await getPrescriptionGroups(req.params.id, req.user);
    if (!groups) return res.status(404).json({ message: 'Case not found or access denied' });
    res.json(groups);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.addPrescription = async (req, res) => {
  try {
    const { caseId, medicines = [], patientInfo = {}, letterpad = {}, notesText = '', advice = [], nextVisit = null, published = false, showSignature = true, showStamp = true, prescriptionDate, title } = req.body;
    const caseRecord = await Case.findOne({ where: { id: caseId, doctorId: req.user.id } });
    if (!caseRecord) return res.status(404).json({ message: 'Case not found or access denied' });
    const validMedicines = medicines.length ? medicines.filter(item => item.medicine) : [req.body].filter(item => item.medicine);
    if (!validMedicines.length) return res.status(400).json({ message: 'At least one medicine is required' });
    const groupId = req.body.prescriptionGroupId || makeGroupId();
    const snapshot = {
      prescriptionGroupId: groupId,
      prescriptionDate: prescriptionDate || new Date(),
      title: title || validMedicines[0].medicine,
      patientInfo,
      letterpad,
      notesText,
      advice,
      nextVisit: nextVisit || null,
      published,
      showSignature,
      showStamp,
      logoImage: letterpad.logoImage || '',
      signatureImage: letterpad.signatureImage || '',
      stampImage: letterpad.stampImage || ''
    };
    await Doctor.update({
      letterpadDefault: { ...letterpad, logoImage: '', signatureImage: '', stampImage: '' },
      letterpadLogoImage: letterpad.logoImage || '',
      letterpadSignatureImage: letterpad.signatureImage || '',
      letterpadStampImage: letterpad.stampImage || ''
    }, { where: { id: req.user.id } });

    const created = [];
    for (const item of validMedicines) {
      created.push(await Prescription.create({
        caseId,
        ...snapshot,
        medicine: item.medicine,
        dosage: item.dosage,
        frequency: item.frequency,
        duration: item.duration,
        notes: item.notes
      }));
    }
    res.status(201).json(serializePrescriptionGroup(created));
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updatePrescription = async (req, res) => {
  try {
    const caseRecord = await Case.findOne({ where: { id: req.params.id, doctorId: req.user.id } });
    if (!caseRecord) return res.status(404).json({ message: 'Case not found or access denied' });
    const where = req.params.groupId.startsWith('legacy-')
      ? { caseId: caseRecord.id, id: req.params.groupId.replace('legacy-', '') }
      : { caseId: caseRecord.id, prescriptionGroupId: req.params.groupId };
    const existing = await Prescription.findAll({ where });
    if (!existing.length) return res.status(404).json({ message: 'Prescription not found' });
    await Prescription.destroy({ where });
    req.body.caseId = caseRecord.id;
    req.body.prescriptionGroupId = req.params.groupId;
    return exports.addPrescription(req, res);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updatePrescriptionPublish = async (req, res) => {
  try {
    const caseRecord = await Case.findOne({ where: { id: req.params.id, doctorId: req.user.id } });
    if (!caseRecord) return res.status(404).json({ message: 'Case not found or access denied' });
    const where = req.params.groupId.startsWith('legacy-')
      ? { caseId: caseRecord.id, id: req.params.groupId.replace('legacy-', '') }
      : { caseId: caseRecord.id, prescriptionGroupId: req.params.groupId };
    const [count] = await Prescription.update({ published: !!req.body.published }, { where });
    if (!count) return res.status(404).json({ message: 'Prescription not found' });
    res.json({ published: !!req.body.published });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deletePrescription = async (req, res) => {
  try {
    const caseRecord = await Case.findOne({ where: { id: req.params.id, doctorId: req.user.id } });
    if (!caseRecord) return res.status(404).json({ message: 'Case not found or access denied' });
    const where = req.params.groupId.startsWith('legacy-')
      ? { caseId: caseRecord.id, id: req.params.groupId.replace('legacy-', '') }
      : { caseId: caseRecord.id, prescriptionGroupId: req.params.groupId };
    const count = await Prescription.destroy({ where });
    if (!count) return res.status(404).json({ message: 'Prescription not found' });
    res.json({ message: 'Prescription deleted' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.uploadDocument = async (req, res) => {
  try {
    const { caseId } = req.body;
    const caseRecord = await Case.findOne({ where: { id: caseId } });
    if (!caseRecord) return res.status(404).json({ message: 'Case not found' });
    const document = await Document.create({
      caseId,
      filename: req.file.originalname,
      filepath: `/uploads/${req.user.role}s/${req.file.filename}`,
      filetype: req.file.mimetype,
      uploadedBy: req.user.role
    });
    res.status(201).json(document);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};


exports.deleteDocument = async (req, res) => {
  try {
    const document = await Document.findByPk(req.params.documentId);
    if (!document) return res.status(404).json({ message: 'Document not found' });
    const caseRecord = await findAccessibleCase(document.caseId, req.user);
    if (!caseRecord) return res.status(403).json({ message: 'Access denied' });
    const ownsDocument = document.uploadedBy === req.user.role && (!document.uploadedById || document.uploadedById === req.user.id);
    if (!ownsDocument) return res.status(403).json({ message: 'You can delete only your own uploaded document' });
    await document.destroy();
    res.json({ message: 'Document deleted' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
exports.addFeedback = async (req, res) => {
  try {
    const { caseId, rating, comment } = req.body;
    const caseRecord = await Case.findOne({ where: { id: caseId, patientId: req.user.id, status: 'completed' } });
    if (!caseRecord) return res.status(404).json({ message: 'Case not found or cannot add feedback' });
    const feedback = await Feedback.create({ caseId, rating, comment });
    const doctor = await require('../models').Doctor.findByPk(caseRecord.doctorId);
    const avgRating = await Feedback.findOne({
      attributes: [[require('sequelize').fn('AVG', require('sequelize').col('rating')), 'avgRating']],
      where: { '$Case.doctorId$': caseRecord.doctorId },
      include: [{ model: Case }]
    });
    await doctor.update({ rating: avgRating.getDataValue('avgRating'), totalReviews: { increment: 1 } });
    res.status(201).json(feedback);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.generateReport = async (req, res) => {
  try {
    const { role, id } = req.user;
    const where = role === 'doctor' ? { doctorId: id } : { patientId: id };
    const cases = await Case.findAll({
      where,
      include: [
        { model: Prescription },
        { model: Document },
        { model: require('../models').Doctor },
        { model: require('../models').Patient },
        { model: require('../models').Appointment }
      ]
    });
    res.json({ cases });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
exports.updateCaseStatus = async (req, res) => {
  try {
    const caseRecord = await Case.findOne({ where: { id: req.params.id } });
    if (!caseRecord) return res.status(404).json({ message: 'Case not found' });
    if (req.user.role === 'doctor' && caseRecord.doctorId !== req.user.id) return res.status(403).json({ message: 'Access denied' });
    await caseRecord.update({ status: req.body.status, notes: req.body.notes ?? caseRecord.notes });
    const appointment = await Appointment.findByPk(caseRecord.appointmentId);
    if (appointment && req.body.status === 'completed') await appointment.update({ status: 'completed' });
    res.json(caseRecord);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};



exports.deleteCase = async (req, res) => {
  try {
    const caseRecord = await Case.findOne({ where: { id: req.params.id } });
    if (!caseRecord) return res.status(404).json({ message: 'Case not found' });
    if (req.user.role !== 'doctor' || caseRecord.doctorId !== req.user.id) return res.status(403).json({ message: 'Access denied' });
    await Prescription.destroy({ where: { caseId: caseRecord.id } });
    await Document.destroy({ where: { caseId: caseRecord.id } });
    await Feedback.destroy({ where: { caseId: caseRecord.id } });
    await CaseMessage.destroy({ where: { caseId: caseRecord.id } });
    await caseRecord.destroy();
    res.json({ message: 'Case deleted' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};








