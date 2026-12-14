const express = require('express');

const barangController = require('../controllers/barangController');

const router = express.Router();

// Route khusus harus diletakkan sebelum '/:id' agar tidak dianggap sebagai id.
router.get('/stok-kritis', barangController.getStokKritis);

router.post('/', barangController.createBarang);
router.get('/', barangController.getAllBarang);
router.get('/:id', barangController.getBarangById);
router.put('/:id', barangController.updateBarang);
router.delete('/:id', barangController.deleteBarang);

module.exports = router;
