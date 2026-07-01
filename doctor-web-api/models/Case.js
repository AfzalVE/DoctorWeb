const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Case = sequelize.define('Case', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  status: { type: DataTypes.ENUM('active', 'completed', 'closed'), defaultValue: 'active' },
  diagnosis: { type: DataTypes.TEXT },
  notes: { type: DataTypes.TEXT }
});

module.exports = Case;