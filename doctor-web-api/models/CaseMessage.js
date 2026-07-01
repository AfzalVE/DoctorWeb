const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const CaseMessage = sequelize.define('CaseMessage', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  message: { type: DataTypes.TEXT, allowNull: false },
  senderRole: { type: DataTypes.ENUM('doctor', 'patient'), allowNull: false },
  senderId: { type: DataTypes.INTEGER, allowNull: false },
  senderName: { type: DataTypes.STRING, allowNull: false }
});

module.exports = CaseMessage;
