const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');

const Barang = sequelize.define(
  'Barang',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    kode: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: { msg: 'Kode barang sudah dipakai' },
    },
    nama: {
      type: DataTypes.STRING(150),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Nama barang wajib diisi' },
      },
    },
    kategori: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Kategori wajib diisi' },
      },
    },
    satuan: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: 'Pcs',
    },
    hargaBeli: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: { args: [0], msg: 'Harga beli tidak boleh negatif' },
      },
    },
    hargaJual: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: { args: [0], msg: 'Harga jual tidak boleh negatif' },
      },
    },
    stok: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: { args: [0], msg: 'Stok tidak boleh negatif' },
      },
    },
    minStok: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: { args: [0], msg: 'Stok minimum tidak boleh negatif' },
      },
    },
    supplier: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
    deskripsi: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: 'barang',
  },
);

module.exports = Barang;
