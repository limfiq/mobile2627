const express = require('express');
const mahasiswaController = require('../controllers/mahasiswaController');

const router = express.Router();

router.post('/mahasiswa', mahasiswaController.createMahasiswa);
router.get('/mahasiswa', mahasiswaController.getAllMahasiswa);
router.get('/mahasiswa/:id', mahasiswaController.getMahasiswaById);
router.put('/mahasiswa/:id', mahasiswaController.updateMahasiswa);
router.delete('/mahasiswa/:id', mahasiswaController.deleteMahasiswa);

module.exports = router;