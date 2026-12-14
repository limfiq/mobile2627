const { Op } = require('sequelize');

const { Barang, sequelize } = require('../models');
const { kirimError, buatError } = require('../utils/error');

/**
 * Mengubah nilai dari body menjadi bilangan bulat >= 0.
 * Jika kosong, memakai nilai bawaan.
 */
function angkaAtau(value, bawaan, label) {
  if (value === undefined || value === null || value === '') {
    return bawaan;
  }

  const angka = Number(value);

  if (!Number.isFinite(angka) || angka < 0) {
    throw buatError(400, `${label} harus berupa angka dan tidak boleh negatif`);
  }

  return Math.trunc(angka);
}

/**
 * Membuat kode barang otomatis berurutan, misalnya BRG-001.
 */
async function buatKodeBarang() {
  const terakhir = await Barang.findOne({
    order: [['id', 'DESC']],
    attributes: ['id'],
  });
  const urutan = (terakhir ? terakhir.id : 0) + 1;

  return `BRG-${String(urutan).padStart(3, '0')}`;
}

async function createBarang(req, res) {
  const {
    kode,
    nama,
    kategori,
    satuan,
    hargaBeli,
    hargaJual,
    stok,
    minStok,
    supplier,
    deskripsi,
  } = req.body || {};

  try {
    if (!nama || !kategori) {
      throw buatError(400, 'Nama dan kategori wajib diisi');
    }

    const barang = await Barang.create({
      kode: kode ? String(kode).trim().toUpperCase() : await buatKodeBarang(),
      nama: String(nama).trim(),
      kategori: String(kategori).trim(),
      satuan: satuan ? String(satuan).trim() : 'Pcs',
      hargaBeli: angkaAtau(hargaBeli, 0, 'Harga beli'),
      hargaJual: angkaAtau(hargaJual, 0, 'Harga jual'),
      stok: angkaAtau(stok, 0, 'Stok'),
      minStok: angkaAtau(minStok, 0, 'Stok minimum'),
      supplier: supplier ? String(supplier).trim() : null,
      deskripsi: deskripsi ? String(deskripsi).trim() : null,
      userId: req.user.id,
    });

    return res.status(201).json({
      message: 'Barang berhasil ditambahkan',
      data: barang,
    });
  } catch (error) {
    return kirimError(res, error);
  }
}

async function getAllBarang(req, res) {
  const { q, kategori, kritis } = req.query;

  try {
    const kondisi = [];

    if (q) {
      kondisi.push({ nama: { [Op.like]: `%${q}%` } });
    }

    if (kategori) {
      kondisi.push({ kategori });
    }

    if (String(kritis).toLowerCase() === 'true') {
      kondisi.push(sequelize.where(sequelize.col('stok'), Op.lte, sequelize.col('minStok')));
    }

    const where = { userId: req.user.id };

    if (kondisi.length > 0) {
      where[Op.and] = kondisi;
    }

    const data = await Barang.findAll({
      where,
      order: [['id', 'ASC']],
    });

    return res.json({ total: data.length, data });
  } catch (error) {
    return kirimError(res, error);
  }
}

async function getStokKritis(req, res) {
  try {
    const data = await Barang.findAll({
      where: {
        userId: req.user.id,
        [Op.and]: [
          sequelize.where(sequelize.col('stok'), Op.lte, sequelize.col('minStok')),
        ],
      },
      order: [['stok', 'ASC']],
    });

    return res.json({ total: data.length, data });
  } catch (error) {
    return kirimError(res, error);
  }
}

async function getBarangById(req, res) {
  try {
    const barang = await Barang.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!barang) {
      throw buatError(404, 'Barang tidak ditemukan');
    }

    return res.json({ data: barang });
  } catch (error) {
    return kirimError(res, error);
  }
}

async function updateBarang(req, res) {
  const {
    kode,
    nama,
    kategori,
    satuan,
    hargaBeli,
    hargaJual,
    stok,
    minStok,
    supplier,
    deskripsi,
  } = req.body || {};

  try {
    const barang = await Barang.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!barang) {
      throw buatError(404, 'Barang tidak ditemukan');
    }

    const perubahan = {};

    if (kode !== undefined) {
      if (!String(kode).trim()) {
        throw buatError(400, 'Kode barang tidak boleh kosong');
      }
      perubahan.kode = String(kode).trim().toUpperCase();
    }

    if (nama !== undefined) {
      if (!String(nama).trim()) {
        throw buatError(400, 'Nama barang tidak boleh kosong');
      }
      perubahan.nama = String(nama).trim();
    }

    if (kategori !== undefined) {
      if (!String(kategori).trim()) {
        throw buatError(400, 'Kategori tidak boleh kosong');
      }
      perubahan.kategori = String(kategori).trim();
    }

    if (satuan !== undefined) {
      perubahan.satuan = String(satuan).trim() || 'Pcs';
    }

    if (hargaBeli !== undefined) {
      perubahan.hargaBeli = angkaAtau(hargaBeli, 0, 'Harga beli');
    }

    if (hargaJual !== undefined) {
      perubahan.hargaJual = angkaAtau(hargaJual, 0, 'Harga jual');
    }

    if (stok !== undefined) {
      perubahan.stok = angkaAtau(stok, 0, 'Stok');
    }

    if (minStok !== undefined) {
      perubahan.minStok = angkaAtau(minStok, 0, 'Stok minimum');
    }

    if (supplier !== undefined) {
      perubahan.supplier = supplier ? String(supplier).trim() : null;
    }

    if (deskripsi !== undefined) {
      perubahan.deskripsi = deskripsi ? String(deskripsi).trim() : null;
    }

    if (Object.keys(perubahan).length === 0) {
      throw buatError(400, 'Tidak ada data yang diubah');
    }

    await barang.update(perubahan);

    return res.json({
      message: 'Barang berhasil diperbarui',
      data: barang,
    });
  } catch (error) {
    return kirimError(res, error);
  }
}

async function deleteBarang(req, res) {
  try {
    const barang = await Barang.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!barang) {
      throw buatError(404, 'Barang tidak ditemukan');
    }

    await barang.destroy();

    return res.json({ message: 'Barang berhasil dihapus' });
  } catch (error) {
    return kirimError(res, error);
  }
}

module.exports = {
  createBarang,
  getAllBarang,
  getStokKritis,
  getBarangById,
  updateBarang,
  deleteBarang,
};
