const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Document = sequelize.define('Document', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  filename: { type: DataTypes.STRING, allowNull: false },
  filepath: { type: DataTypes.STRING, allowNull: false },
  filetype: { type: DataTypes.STRING },
  uploadedBy: { type: DataTypes.ENUM('doctor', 'patient'), allowNull: false },
  uploadedById: { type: DataTypes.INTEGER }
});

module.exports = Document;
