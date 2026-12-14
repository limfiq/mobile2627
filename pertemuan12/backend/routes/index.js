const express = require('express');

const authenticate = require('../middlewares/auth');
const authRoutes = require('./authRoutes');
const barangRoutes = require('./barangRoutes');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok', waktu: new Date().toISOString() });
});

router.use('/auth', authRoutes);
router.use('/barang', authenticate, barangRoutes);

module.exports = router;
