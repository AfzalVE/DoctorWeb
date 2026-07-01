const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Doctor = sequelize.define('Doctor', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  mobile: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
  profilePhoto: { type: DataTypes.STRING },
  isOnline: { type: DataTypes.BOOLEAN, defaultValue: false },
  specialization: { type: DataTypes.STRING },
  experience: { type: DataTypes.INTEGER },
  consultationFee: { type: DataTypes.DECIMAL(10, 2) },
  rating: { type: DataTypes.DECIMAL(3, 2), defaultValue: 0 },
  totalReviews: { type: DataTypes.INTEGER, defaultValue: 0 },
  letterpadDefault: { type: DataTypes.JSON },
  letterpadLogoImage: { type: DataTypes.TEXT('long') },
  letterpadSignatureImage: { type: DataTypes.TEXT('long') },
  letterpadStampImage: { type: DataTypes.TEXT('long') }
});

module.exports = Doctor;
