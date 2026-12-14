const sequelize = require('../config/database');
const User = require('./user');
const Barang = require('./barang');

// Satu user memiliki banyak barang. Jika user dihapus, barangnya ikut terhapus.
User.hasMany(Barang, {
  foreignKey: 'userId',
  as: 'barang',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

Barang.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
});

module.exports = { sequelize, User, Barang };
