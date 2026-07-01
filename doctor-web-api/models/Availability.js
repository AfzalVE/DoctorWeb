const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Availability = sequelize.define('Availability', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  day: { type: DataTypes.ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'), allowNull: false },
  startTime: { type: DataTypes.TIME, allowNull: false },
  endTime: { type: DataTypes.TIME, allowNull: false },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true }
});

module.exports = Availability;