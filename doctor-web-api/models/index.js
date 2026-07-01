const sequelize = require('../config/db');
const Doctor = require('./Doctor');
const Patient = require('./Patient');
const Service = require('./Service');
const Availability = require('./Availability');
const Appointment = require('./Appointment');
const Case = require('./Case');
const Prescription = require('./Prescription');
const Document = require('./Document');
const Feedback = require('./Feedback');
const CaseMessage = require('./CaseMessage');

// Doctor - Service (Many-to-Many)
Doctor.belongsToMany(Service, { through: 'DoctorServices' });
Service.belongsToMany(Doctor, { through: 'DoctorServices' });

// Doctor - Availability (One-to-Many)
Doctor.hasMany(Availability, { foreignKey: 'doctorId' });
Availability.belongsTo(Doctor, { foreignKey: 'doctorId' });

// Doctor - Appointment (One-to-Many)
Doctor.hasMany(Appointment, { foreignKey: 'doctorId' });
Appointment.belongsTo(Doctor, { foreignKey: 'doctorId' });

// Patient - Appointment (One-to-Many)
Patient.hasMany(Appointment, { foreignKey: 'patientId' });
Appointment.belongsTo(Patient, { foreignKey: 'patientId' });

// Doctor - Case (One-to-Many)
Doctor.hasMany(Case, { foreignKey: 'doctorId' });
Case.belongsTo(Doctor, { foreignKey: 'doctorId' });

// Patient - Case (One-to-Many)
Patient.hasMany(Case, { foreignKey: 'patientId' });
Case.belongsTo(Patient, { foreignKey: 'patientId' });

// Case - Prescription (One-to-Many)
Case.hasMany(Prescription, { foreignKey: 'caseId' });
Prescription.belongsTo(Case, { foreignKey: 'caseId' });

// Case - Document (One-to-Many)
Case.hasMany(Document, { foreignKey: 'caseId' });
Document.belongsTo(Case, { foreignKey: 'caseId' });

// Case - Message (One-to-Many)
Case.hasMany(CaseMessage, { foreignKey: 'caseId' });
CaseMessage.belongsTo(Case, { foreignKey: 'caseId' });

// Appointment - Case (One-to-One)
Appointment.hasOne(Case, { foreignKey: 'appointmentId' });
Case.belongsTo(Appointment, { foreignKey: 'appointmentId' });

// Case - Feedback (One-to-One)
Case.hasOne(Feedback, { foreignKey: 'caseId' });
Feedback.belongsTo(Case, { foreignKey: 'caseId' });

const syncDb = async () => {
  await sequelize.sync({ force: false, alter: true });
  console.log('Database synced');
};

module.exports = { sequelize, syncDb, Doctor, Patient, Service, Availability, Appointment, Case, Prescription, Document, Feedback, CaseMessage };

