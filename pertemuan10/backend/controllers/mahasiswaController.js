const db = require('../config/database');

async function createMahasiswa(req, res) {
  const { idMahasiswa, nama, prodi, angkatan } = req.body;

  if (!idMahasiswa || !nama || !prodi || !angkatan) {
    return res.status(400).json({ message: 'Semua field wajib diisi!' });
  }

  try {
    const sql = 'INSERT INTO mahasiswa (idMahasiswa, nama, prodi, angkatan) VALUES (?, ?, ?, ?)';
    await db.query(sql, [idMahasiswa, nama, prodi, angkatan]);
    return res.status(201).json({
      message: 'Data mahasiswa berhasil ditambahkan',
      data: { idMahasiswa, nama, prodi, angkatan }
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'idMahasiswa sudah terdaftar!' });
    }
    return res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
}

async function getAllMahasiswa(req, res) {
  try {
    const [rows] = await db.query('SELECT * FROM mahasiswa');
    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ message: 'Gagal mengambil data', error: error.message });
  }
}

async function getMahasiswaById(req, res) {
  const { id } = req.params;

  try {
    const [rows] = await db.query('SELECT * FROM mahasiswa WHERE idMahasiswa = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Mahasiswa tidak ditemukan' });
    }
    return res.json(rows[0]);
  } catch (error) {
    return res.status(500).json({ message: 'Gagal mengambil data', error: error.message });
  }
}

async function updateMahasiswa(req, res) {
  const { id } = req.params;
  const { nama, prodi, angkatan } = req.body;

  if (!nama || !prodi || !angkatan) {
    return res.status(400).json({ message: 'Nama, prodi, dan angkatan wajib diisi!' });
  }

  try {
    const sql = 'UPDATE mahasiswa SET nama = ?, prodi = ?, angkatan = ? WHERE idMahasiswa = ?';
    const [result] = await db.query(sql, [nama, prodi, angkatan, id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Mahasiswa tidak ditemukan' });
    }
    return res.json({ message: 'Data mahasiswa berhasil diperbarui' });
  } catch (error) {
    return res.status(500).json({ message: 'Gagal memperbarui data', error: error.message });
  }
}

async function deleteMahasiswa(req, res) {
  const { id } = req.params;

  try {
    const [result] = await db.query('DELETE FROM mahasiswa WHERE idMahasiswa = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Mahasiswa tidak ditemukan' });
    }
    return res.json({ message: 'Data mahasiswa berhasil dihapus' });
  } catch (error) {
    return res.status(500).json({ message: 'Gagal menghapus data', error: error.message });
  }
}

module.exports = {
  createMahasiswa,
  getAllMahasiswa,
  getMahasiswaById,
  updateMahasiswa,
  deleteMahasiswa
};
