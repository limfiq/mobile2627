const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');

const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    nama: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Nama wajib diisi' },
      },
    },
    username: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: { msg: 'Username sudah terdaftar' },
      validate: {
        notEmpty: { msg: 'Username wajib diisi' },
        len: {
          args: [3, 50],
          msg: 'Username harus terdiri dari 3 sampai 50 karakter',
        },
      },
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
  },
  {
    tableName: 'users',
    defaultScope: {
      attributes: { exclude: ['password'] },
    },
    scopes: {
      withPassword: {
        attributes: { include: ['password'] },
      },
    },
  },
);

module.exports = User;
