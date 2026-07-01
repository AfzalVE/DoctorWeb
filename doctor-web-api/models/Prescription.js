const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Prescription = sequelize.define('Prescription', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  prescriptionGroupId: { type: DataTypes.STRING },
  prescriptionDate: { type: DataTypes.DATEONLY },
  title: { type: DataTypes.STRING },
  medicine: { type: DataTypes.STRING, allowNull: false },
  dosage: { type: DataTypes.STRING },
  frequency: { type: DataTypes.STRING },
  duration: { type: DataTypes.STRING },
  notes: { type: DataTypes.TEXT },
  patientInfo: { type: DataTypes.JSON },
  letterpad: { type: DataTypes.JSON },
  notesText: { type: DataTypes.TEXT },
  advice: { type: DataTypes.JSON },
  nextVisit: { type: DataTypes.DATEONLY },
  published: { type: DataTypes.BOOLEAN, defaultValue: false },
  showSignature: { type: DataTypes.BOOLEAN, defaultValue: true },
  showStamp: { type: DataTypes.BOOLEAN, defaultValue: true },
  logoImage: { type: DataTypes.TEXT('long') },
  signatureImage: { type: DataTypes.TEXT('long') },
  stampImage: { type: DataTypes.TEXT('long') }
});

module.exports = Prescription;
